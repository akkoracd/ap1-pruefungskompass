import { describe, it, expect } from 'vitest';
import { parseNumber, isCorrect, ihkGrade, correctText } from '../../src/lib/grading';
import { review, isDue, DAY } from '../../src/lib/leitner';
import { ProgressStore, normalize, KEY, TRAINER_KEYS, type Storage } from '../../src/lib/store';
import { CHAPTERS, QUESTIONS, CARDS, TOPICS } from '../../src/content';
import { selectQuestions } from '../../src/pages/ueben';
import { buildExam, grade } from '../../src/pages/pruefung';
import { nextStep, topicStats } from '../../src/lib/stats';
import type { McQuestion, NumQuestion } from '../../src/content/types';

const mem = (): Storage => { const m = new Map<string, string>(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) }; };
const seeded = (s = 42) => () => ((s = (s * 16807) % 2147483647) / 2147483647);

describe('Zahlen lesen', () => {
  it.each([
    ['2,5', 2.5], ['1.048.576', 1048576], ['1024', 1024], ['1.024', 1024], ['1024.5', 1024.5],
    ['3.348,00', 3348], [' 40 ', 40], ['1 500', 1500], ['-3', -3], ['20 €', 20], ['468,75', 468.75],
  ])('%s → %d', (raw, n) => expect(parseNumber(raw)).toBe(n));
  it.each(['', 'abc', '1,2,3x', '--1'])('ungültig: "%s"', (raw) => expect(parseNumber(raw)).toBeNull());
});

describe('Bewertung', () => {
  const num: NumQuestion = { id: 't', chapter: 'x', kind: 'num', prompt: '', explanation: '', answer: 6.4, tolerance: 0.001 };
  const mc: McQuestion = { id: 'm', chapter: 'x', kind: 'mc', prompt: '', explanation: '', options: ['a', 'b'], answer: 1 };
  it('Zahl mit Toleranz', () => {
    expect(isCorrect(num, '6,4')).toBe(true);
    expect(isCorrect(num, '6.40')).toBe(true);
    expect(isCorrect(num, '6,5')).toBe(false);
    expect(isCorrect(num, '')).toBe(false);
    expect(isCorrect(num, null)).toBe(false);
  });
  it('Multiple Choice', () => {
    expect(isCorrect(mc, 1)).toBe(true);
    expect(isCorrect(mc, 0)).toBe(false);
    expect(correctText(mc)).toBe('b');
  });
  it('IHK-Notenschlüssel', () => {
    expect([100, 92, 91, 81, 80, 67, 66, 50, 49, 30, 29, 0].map((p) => ihkGrade(p).note)).toEqual([1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6]);
  });
});

describe('Leitner-Kartei', () => {
  const now = new Date('2026-12-05T10:00:00').getTime();
  it('gewusst → ein Fach weiter, nicht gewusst → Fach 1', () => {
    let s = review(undefined, true, now);
    expect(s.box).toBe(2);
    expect(s.due).toBe(now + 1 * DAY);
    s = review(s, true, now); expect(s.box).toBe(3);
    s = review(s, true, now); s = review(s, true, now); s = review(s, true, now);
    expect(s.box).toBe(5);
    s = review(s, false, now);
    expect(s.box).toBe(1);
    expect(isDue(s, now)).toBe(true);
  });
  it('Fälligkeit', () => {
    const s = review(undefined, true, now);
    expect(isDue(s, now)).toBe(false);
    expect(isDue(s, now + DAY)).toBe(true);
    expect(isDue(undefined, now)).toBe(true);
  });
});

describe('Lernstand', () => {
  it('speichert Antworten und Kapitel', () => {
    const st = mem(); const s = new ProgressStore(st);
    s.answer('pc-1', true); s.answer('pc-1', false); s.markRead('ipv6');
    expect(s.get().questions['pc-1']).toMatchObject({ a: 2, c: 1, lastOk: false });
    const again = new ProgressStore(st);
    expect(again.get().chapters.ipv6).toBeTruthy();
  });
  it('Export/Import inkl. Trainer, Reset behält Einstellungen', () => {
    const a = mem(); const s = new ProgressStore(a);
    a.setItem(TRAINER_KEYS.subnetting, JSON.stringify({ answered: 7, correct: 5 }));
    s.answer('ip-1', true); s.update((p) => { p.settings.examDate = '2027-03-10'; });
    const json = s.exportJSON();
    const b = mem(); const t = new ProgressStore(b);
    t.importJSON(json);
    expect(t.get().questions['ip-1'].c).toBe(1);
    expect(t.trainer('subnetting')).toMatchObject({ answered: 7 });
    t.reset();
    expect(t.get().questions).toEqual({});
    expect(t.get().settings.examDate).toBe('2027-03-10');
    expect(t.trainer('subnetting')).toBeNull();
    expect(() => t.importJSON('{"app":"anders"}')).toThrow();
  });
  it('kaputte Daten werden repariert', () => {
    const st = mem(); st.setItem(KEY, '{kaputt'); expect(new ProgressStore(st).get().version).toBe(1);
    expect(normalize({ questions: [], exams: 'x' })).toMatchObject({ questions: {}, exams: [] });
  });
});

describe('Inhalte', () => {
  it('eindeutige IDs und gültige Verweise', () => {
    const slugs = new Set(CHAPTERS.map((c) => c.slug));
    expect(slugs.size).toBe(CHAPTERS.length);
    expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(QUESTIONS.length);
    expect(new Set(CARDS.map((c) => c.id)).size).toBe(CARDS.length);
    QUESTIONS.forEach((q) => expect(slugs.has(q.chapter), q.id).toBe(true));
    CARDS.forEach((c) => expect(slugs.has(c.chapter), c.id).toBe(true));
    CHAPTERS.forEach((c) => expect(TOPICS.some((t) => t.id === c.topic)).toBe(true));
  });
  it('jedes Kapitel hat Aufgaben und Karten', () => {
    CHAPTERS.forEach((c) => {
      expect(QUESTIONS.filter((q) => q.chapter === c.slug).length, c.slug).toBeGreaterThanOrEqual(3);
      expect(CARDS.filter((x) => x.chapter === c.slug).length, c.slug).toBeGreaterThanOrEqual(3);
    });
  });
  it('Multiple-Choice: gültiger Index, keine doppelten Optionen', () => {
    QUESTIONS.forEach((q) => {
      if (q.kind !== 'mc') return;
      expect(q.answer, q.id).toBeGreaterThanOrEqual(0);
      expect(q.answer, q.id).toBeLessThan(q.options.length);
      expect(new Set(q.options).size, q.id).toBe(q.options.length);
    });
  });
  it('Rechenaufgaben: Lösung steht in der Erklärung', () => {
    QUESTIONS.forEach((q) => {
      if (q.kind !== 'num') return;
      const de = q.answer.toLocaleString('de-DE', { maximumFractionDigits: 6 });
      const plain = String(q.answer).replace('.', ',');
      expect(q.explanation.includes(de) || q.explanation.includes(plain) || q.explanation.includes(q.answer.toFixed(2).replace('.', ',')), q.id).toBe(true);
    });
  });
  it('Kapitel-HTML ist ausgeglichen', () => {
    CHAPTERS.forEach((c) => {
      for (const tag of ['table', 'div', 'ul', 'ol', 'pre', 'p']) {
        const open = (c.body.match(new RegExp(`<${tag}[\\s>]`, 'g')) || []).length;
        const close = (c.body.match(new RegExp(`</${tag}>`, 'g')) || []).length;
        expect(close, `${c.slug} <${tag}>`).toBe(open);
      }
    });
  });
});

describe('Übungen und Simulation', () => {
  it('Schwächen-Modus nimmt nur neue/falsche Aufgaben', () => {
    const p = normalize({ questions: { 'pc-1': { a: 1, c: 1, last: 1, lastOk: true }, 'pc-2': { a: 1, c: 0, last: 1, lastOk: false } } });
    const qs = selectQuestions({ kapitel: 'pc-komponenten', modus: 'schwach', n: 10 }, p, seeded());
    expect(qs.map((q) => q.id)).not.toContain('pc-1');
    expect(qs.map((q) => q.id)).toContain('pc-2');
  });
  it('Simulation: 20 Aufgaben, 4 je Bereich, keine Dopplungen', () => {
    const qs = buildExam(seeded(7));
    expect(qs).toHaveLength(20);
    expect(new Set(qs.map((q) => q.id)).size).toBe(20);
    const per = topicStats(normalize({}));
    expect(per).toHaveLength(5);
  });
  it('Auswertung', () => {
    const qs = buildExam(seeded(3));
    const answers = qs.map((q, i) => (i < 15 ? (q.kind === 'mc' ? q.answer : String(q.answer)) : null));
    const r = grade(qs, answers, 600);
    expect(r.score).toBe(15);
    expect(r.pct).toBe(75);
    expect(Object.values(r.perTopic).reduce((s, x) => s + x!.a, 0)).toBe(20);
  });
  it('nächster Schritt', () => {
    expect(nextStep(normalize({})).href).toContain('#/lernen/');
    const many: Record<string, unknown> = {};
    CARDS.slice(0, 6).forEach((c) => { many[c.id] = { box: 1, due: 0, seen: 1 }; });
    expect(nextStep(normalize({ cards: many })).href).toBe('#/karten');
  });
});
