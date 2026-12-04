import { CHAPTERS, QUESTIONS, CARDS, TOPICS, chapterBySlug } from '../content';
import type { TopicId } from '../content/types';
import type { Progress } from './store';
import { pct } from './dom';
import { isDue } from './leitner';

export interface TopicStats {
  id: TopicId;
  chapters: number; read: number;
  questions: number; tried: number; a: number; c: number; rate: number | null;
  cards: number; mastered: number;
}

const topicOfQ = (chapter: string) => chapterBySlug(chapter)!.topic;

export function topicStats(p: Progress): TopicStats[] {
  return TOPICS.map((t) => {
    const chs = CHAPTERS.filter((c) => c.topic === t.id);
    const qs = QUESTIONS.filter((q) => topicOfQ(q.chapter) === t.id);
    const cs = CARDS.filter((c) => topicOfQ(c.chapter) === t.id);
    let a = 0, c = 0, tried = 0;
    qs.forEach((q) => { const s = p.questions[q.id]; if (s) { a += s.a; c += s.c; tried++; } });
    return {
      id: t.id,
      chapters: chs.length, read: chs.filter((x) => p.chapters[x.slug]).length,
      questions: qs.length, tried, a, c, rate: pct(c, a),
      cards: cs.length, mastered: cs.filter((x) => (p.cards[x.id]?.box ?? 0) >= 4).length,
    };
  });
}

export function overall(p: Progress) {
  const ts = topicStats(p);
  const sum = (k: keyof TopicStats) => ts.reduce((s, t) => s + (t[k] as number), 0);
  return {
    read: sum('read'), chapters: sum('chapters'),
    a: sum('a'), c: sum('c'), tried: sum('tried'), questions: sum('questions'),
    rate: pct(sum('c'), sum('a')),
    mastered: sum('mastered'), cards: sum('cards'),
    /** bereits gelernte Karten, die heute wiederholt werden sollten */
    due: CARDS.filter((c) => p.cards[c.id] && isDue(p.cards[c.id], Date.now())).length,
    fresh: CARDS.filter((c) => !p.cards[c.id]).length,
  };
}

export interface NextStep { title: string; text: string; href: string; cta: string }

/** Empfiehlt den sinnvollsten nächsten Lernschritt */
export function nextStep(p: Progress, now = Date.now()): NextStep {
  const ts = topicStats(p);
  const due = CARDS.filter((c) => p.cards[c.id] && isDue(p.cards[c.id], now)).length;
  if (due >= 5) return { title: `${due} Karteikarten sind fällig`, text: 'Wiederholen festigt das Wissen – das dauert nur ein paar Minuten.', href: '#/karten', cta: 'Jetzt wiederholen' };
  const weak = ts.filter((t) => t.a >= 4 && (t.rate ?? 100) < 70).sort((x, y) => (x.rate ?? 0) - (y.rate ?? 0))[0];
  if (weak) {
    const t = TOPICS.find((x) => x.id === weak.id)!;
    const unread = CHAPTERS.find((c) => c.topic === weak.id && !p.chapters[c.slug]);
    if (unread) return { title: `Schwachstelle: ${t.title} (${weak.rate} %)`, text: `Lies zuerst „${unread.title}“ und übe dann die Aufgaben dazu.`, href: `#/lernen/${unread.slug}`, cta: 'Kapitel öffnen' };
    return { title: `Schwachstelle: ${t.title} (${weak.rate} %)`, text: 'Übe gezielt die Aufgaben, die du noch nicht sicher kannst.', href: `#/ueben?thema=${weak.id}&modus=schwach`, cta: 'Gezielt üben' };
  }
  const firstUnread = CHAPTERS.find((c) => !p.chapters[c.slug]);
  if (firstUnread && Object.keys(p.chapters).length === 0) return { title: 'Starte mit dem ersten Lernthema', text: `„${firstUnread.title}“ – danach die passenden Übungsaufgaben.`, href: `#/lernen/${firstUnread.slug}`, cta: 'Los geht’s' };
  const untried = ts.find((t) => t.tried === 0);
  if (untried) {
    const t = TOPICS.find((x) => x.id === untried.id)!;
    return { title: `Noch nicht geübt: ${t.title}`, text: 'Teste dich mit 10 Aufgaben aus diesem Bereich.', href: `#/ueben?thema=${t.id}`, cta: 'Aufgaben starten' };
  }
  if (firstUnread) return { title: 'Nächstes Lernthema', text: `„${firstUnread.title}“ hast du noch nicht gelesen.`, href: `#/lernen/${firstUnread.slug}`, cta: 'Kapitel öffnen' };
  return { title: 'Bereit für die Simulation', text: 'Du hast alle Themen bearbeitet. Teste dich unter Prüfungsbedingungen.', href: '#/pruefung', cta: 'Simulation starten' };
}
