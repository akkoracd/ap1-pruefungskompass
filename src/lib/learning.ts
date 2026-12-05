/**
 * Lernlogik: Kapitelstatus, Beherrschungsgrad, Empfehlungen und Auswahl von Übungsfragen.
 * Reine Funktionen ohne Datenimporte – die Aufrufer übergeben Aufgaben und Kapitel.
 * Schwellen angelehnt an den IHK-Notenschlüssel: ≥ 81 % = Note 2 oder besser, ≥ 67 % = Note 3.
 */
import type { ProgressData, TaskAttempt } from './progress';

export const MASTERY = { beherrscht: 0.81, solide: 0.67 } as const;
export type MasteryLevel = 'beherrscht' | 'solide' | 'lernbedarf' | 'offen';
export const QUIZ_SIZE = 5;
export const REVIEW_AFTER_DAYS = 7;

export interface TaskLite {
  id: string;
  topics: string[];
  difficulty: number;
  points: number;
}
export interface LessonLite {
  id: string;
  title: string;
  area: string;
  topics: string[];
  order: number;
}

export function masteryLevel(ratio: number | null): MasteryLevel {
  if (ratio === null) return 'offen';
  if (ratio >= MASTERY.beherrscht) return 'beherrscht';
  if (ratio >= MASTERY.solide) return 'solide';
  return 'lernbedarf';
}

/** Aufgaben der Wissensabfrage eines Kapitels: die ersten QUIZ_SIZE passenden Aufgaben nach Schwierigkeit. */
export function quizTaskIds(lessonTopics: string[], tasks: TaskLite[], size = QUIZ_SIZE): string[] {
  return tasks
    .filter((t) => t.topics.some((x) => lessonTopics.includes(x)))
    .sort((a, b) => a.difficulty - b.difficulty || a.id.localeCompare(b.id))
    .slice(0, size)
    .map((t) => t.id);
}

function latest(d: ProgressData): Record<string, TaskAttempt> {
  const out: Record<string, TaskAttempt> = {};
  for (const [id, list] of Object.entries(d.tasks)) if (list.length) out[id] = list[list.length - 1];
  return out;
}

export function quizResult(taskIds: string[], d: ProgressData) {
  const l = latest(d);
  const done = taskIds.filter((id) => l[id]);
  const score = done.reduce((s, id) => s + l[id].score, 0);
  const max = done.reduce((s, id) => s + l[id].max, 0);
  return { done: done.length, total: taskIds.length, ratio: max ? score / max : null };
}

export type LessonStatus = 'offen' | 'gelesen' | 'wiederholen' | 'abgeschlossen';

/**
 * offen: nicht gelesen und keine Wissensabfrage bearbeitet
 * gelesen: gelesen oder Abfrage begonnen, aber noch nicht vollständig
 * wiederholen: Abfrage vollständig, aber unter 67 %
 * abgeschlossen: gelesen und Abfrage vollständig mit mindestens 67 %
 */
export function lessonStatus(lessonId: string, quizIds: string[], d: ProgressData): LessonStatus {
  const read = Boolean(d.lessonsRead[lessonId]);
  const q = quizResult(quizIds, d);
  if (q.total > 0 && q.done === q.total) {
    if ((q.ratio ?? 0) < MASTERY.solide) return 'wiederholen';
    return read ? 'abgeschlossen' : 'gelesen';
  }
  if (q.total === 0 && read) return 'abgeschlossen';
  return read || q.done > 0 ? 'gelesen' : 'offen';
}

export interface Mastery {
  key: string;
  score: number;
  max: number;
  ratio: number | null;
  attempts: number;
  level: MasteryLevel;
}

/** Beherrschung je Thema aus letzten Aufgabenversuchen und gespeicherten Simulationen. */
export function topicMastery(tasks: TaskLite[], d: ProgressData): Map<string, Mastery> {
  const l = latest(d);
  const agg = new Map<string, { s: number; m: number; n: number }>();
  const add = (topic: string, s: number, m: number) => {
    const a = agg.get(topic) ?? { s: 0, m: 0, n: 0 };
    a.s += s;
    a.m += m;
    a.n += 1;
    agg.set(topic, a);
  };
  for (const t of tasks) {
    const a = l[t.id];
    if (!a) continue;
    for (const tp of t.topics) add(tp, a.score / t.topics.length, a.max / t.topics.length);
  }
  for (const sim of d.simulations) for (const t of sim.byTopic) add(t.topic, t.score, t.max);
  const out = new Map<string, Mastery>();
  for (const [key, a] of agg) {
    const ratio = a.m ? a.s / a.m : null;
    out.set(key, { key, score: a.s, max: a.m, ratio, attempts: a.n, level: masteryLevel(ratio) });
  }
  return out;
}

/** Fasst Themen zu Bereichen zusammen (gewichtet nach Punkten). */
export function areaMastery(topicArea: Record<string, string>, byTopic: Map<string, Mastery>): Map<string, Mastery> {
  const out = new Map<string, Mastery>();
  for (const m of byTopic.values()) {
    const area = topicArea[m.key];
    if (!area) continue;
    const a = out.get(area) ?? { key: area, score: 0, max: 0, ratio: null, attempts: 0, level: 'offen' as MasteryLevel };
    a.score += m.score;
    a.max += m.max;
    a.attempts += m.attempts;
    a.ratio = a.max ? a.score / a.max : null;
    a.level = masteryLevel(a.ratio);
    out.set(area, a);
  }
  return out;
}

export interface Recommendation {
  kind: 'markiert' | 'wiederholen' | 'schwaeche' | 'faellig' | 'weiter';
  lessonId?: string;
  topic?: string;
  text: string;
}

/** Empfehlungen für die nächsten Lernschritte, wichtigste zuerst (ohne Duplikate je Kapitel). */
export function recommendations(
  lessons: LessonLite[],
  quizIds: Record<string, string[]>,
  tasks: TaskLite[],
  d: ProgressData,
  now = new Date(),
  limit = 6,
): Recommendation[] {
  const out: Recommendation[] = [];
  const used = new Set<string>();
  const push = (r: Recommendation) => {
    if (r.lessonId && used.has(r.lessonId)) return;
    if (r.lessonId) used.add(r.lessonId);
    out.push(r);
  };
  const status = (l: LessonLite) => lessonStatus(l.id, quizIds[l.id] ?? [], d);
  const ordered = [...lessons].sort((a, b) => a.area.localeCompare(b.area) || a.order - b.order);

  for (const l of ordered)
    if (d.flaggedLessons?.[l.id] && status(l) !== 'abgeschlossen')
      push({ kind: 'markiert', lessonId: l.id, text: `Als schwierig markiert: „${l.title}“ noch einmal durcharbeiten` });
  for (const l of ordered)
    if (status(l) === 'wiederholen') push({ kind: 'wiederholen', lessonId: l.id, text: `Wissensabfrage unter 67 %: „${l.title}“ wiederholen` });

  const weak = [...topicMastery(tasks, d).values()].filter((m) => m.level === 'lernbedarf').sort((a, b) => (a.ratio ?? 0) - (b.ratio ?? 0));
  for (const m of weak) {
    const l = lessons.find((x) => x.topics.includes(m.key));
    if (l) push({ kind: 'schwaeche', lessonId: l.id, topic: m.key, text: `Schwäche bei einem Thema aus „${l.title}“ (${Math.round((m.ratio ?? 0) * 100)} %)` });
  }

  const due = dueTaskIds(tasks, d, now);
  if (due.length) out.push({ kind: 'faellig', text: `${due.length} Aufgaben sind zur Wiederholung fällig` });

  for (const l of ordered)
    if (status(l) === 'offen' || status(l) === 'gelesen')
      push({ kind: 'weiter', lessonId: l.id, text: status(l) === 'gelesen' ? `Wissensabfrage zu „${l.title}“ abschließen` : `Neues Kapitel: „${l.title}“` });

  return out.slice(0, limit);
}

/** Fällig: letzter Versuch unter 67 % oder älter als REVIEW_AFTER_DAYS Tage. */
export function dueTaskIds(tasks: TaskLite[], d: ProgressData, now = new Date()): string[] {
  const l = latest(d);
  const limit = REVIEW_AFTER_DAYS * 24 * 3600 * 1000;
  return tasks
    .filter((t) => {
      const a = l[t.id];
      if (!a) return false;
      return a.score / a.max < MASTERY.solide || now.getTime() - new Date(a.at).getTime() > limit;
    })
    .map((t) => t.id);
}

export type TrainingMode = 'zufall' | 'schwaechen' | 'markiert' | 'wiederholung' | 'pruefungsmix' | 'neu';

export interface TrainingOptions {
  mode: TrainingMode;
  count: number;
  area?: string;
  difficulty?: number;
  topicArea: Record<string, string>;
  lessons: LessonLite[];
  rng?: () => number;
  now?: Date;
}

function shuffle<T>(arr: T[], rng: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Wählt Aufgaben für eine Trainingsrunde aus. Gibt eine leere Liste zurück, wenn der Modus keine Aufgaben findet. */
export function pickTraining(tasks: TaskLite[], d: ProgressData, o: TrainingOptions): string[] {
  const rng = o.rng ?? Math.random;
  let pool = tasks.filter(
    (t) =>
      (!o.area || t.topics.some((x) => o.topicArea[x] === o.area)) && (!o.difficulty || t.difficulty === o.difficulty),
  );
  const l = latest(d);
  switch (o.mode) {
    case 'neu':
      pool = pool.filter((t) => !l[t.id]);
      break;
    case 'wiederholung': {
      const due = new Set(dueTaskIds(pool, d, o.now));
      pool = pool.filter((t) => due.has(t.id));
      break;
    }
    case 'markiert': {
      const topics = new Set(o.lessons.filter((x) => d.flaggedLessons?.[x.id]).flatMap((x) => x.topics));
      pool = pool.filter((t) => t.topics.some((x) => topics.has(x)));
      break;
    }
    case 'schwaechen': {
      const m = topicMastery(tasks, d);
      const weak = new Set([...m.values()].filter((x) => x.level === 'lernbedarf' || x.level === 'solide').map((x) => x.key));
      pool = pool.filter((t) => t.topics.some((x) => weak.has(x)));
      // schwächste zuerst, innerhalb gleicher Stufe zufällig
      const score = (t: TaskLite) => Math.min(...t.topics.map((x) => m.get(x)?.ratio ?? 1));
      return shuffle(pool, rng)
        .sort((a, b) => score(a) - score(b))
        .slice(0, o.count)
        .map((t) => t.id);
    }
    case 'pruefungsmix': {
      // Reihum aus allen Bereichen, unbearbeitete und schwache Aufgaben bevorzugt
      const byArea = new Map<string, TaskLite[]>();
      for (const t of shuffle(pool, rng)) {
        const area = o.topicArea[t.topics[0]] ?? 'sonstige';
        (byArea.get(area) ?? byArea.set(area, []).get(area)!).push(t);
      }
      const rank = (t: TaskLite) => (l[t.id] ? l[t.id].score / l[t.id].max : -1);
      for (const list of byArea.values()) list.sort((a, b) => rank(a) - rank(b));
      const out: string[] = [];
      const lists = shuffle([...byArea.values()], rng);
      while (out.length < o.count && lists.some((x) => x.length)) for (const list of lists) if (list.length && out.length < o.count) out.push(list.shift()!.id);
      return out;
    }
  }
  return shuffle(pool, rng)
    .slice(0, o.count)
    .map((t) => t.id);
}
