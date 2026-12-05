import { describe, expect, it } from 'vitest';
import { buildStudyPlan, learningDates, remainingMinutes, type PlanLesson } from '../src/lib/studyplan';

const L = (id: string, weight: number, extra: Partial<PlanLesson> = {}): PlanLesson => ({ id, title: id, minutes: 60, weight, ratio: null, status: 'offen', flagged: false, ...extra });
const lessons = [L('a', 0.2), L('b', 1), L('c', 0.5), L('d', 0.1, { status: 'abgeschlossen', ratio: 0.9 }), L('e', 0.3, { status: 'wiederholen', ratio: 0.4 }), L('f', 0.05, { flagged: true })];
const sims = [
  { id: 's1', title: 'Übungsprüfung 1', done: true },
  { id: 's2', title: 'Übungsprüfung 2', done: false },
  { id: 's3', title: 'Übungsprüfung 3', done: false },
];
const base = { today: '2026-12-01', examDate: '2027-03-01', weekdays: [1, 2, 3, 4, 5], minutesPerDay: 60, lessons, simulations: sims };

describe('Lernplan', () => {
  it('zählt nur gewählte Wochentage vor dem Prüfungstag', () => {
    // 01.12.2026 ist ein Dienstag; bis Sonntag 06.12. sind es Di–Fr = 4 Werktage
    expect(learningDates('2026-12-01', '2026-12-07', [1, 2, 3, 4, 5])).toEqual(['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04']);
    expect(learningDates('2026-12-01', '2026-12-07', [0, 6])).toEqual(['2026-12-05', '2026-12-06']);
  });

  it('verteilt Kapitel nach Priorität, lässt abgeschlossene weg und hält das Tageslimit ein', () => {
    const p = buildStudyPlan(base);
    expect(p.order[0]).toBe('b'); // höchstes Prüfungsgewicht
    expect(p.order).not.toContain('d');
    expect(p.notScheduled).toEqual([]);
    for (const d of p.days) if (!d.items.some((i) => i.kind === 'simulation')) expect(d.minutes, d.date).toBeLessThanOrEqual(60);
  });

  it('plant drei Übungsprüfungen (unbearbeitete zuerst) und einen Abschlusstag', () => {
    const p = buildStudyPlan(base);
    const s = p.days.flatMap((d) => d.items.filter((i) => i.kind === 'simulation').map((i) => [d.date, i.simulationId]));
    expect(s.map((x) => x[1])).toEqual(['s2', 's3', 's1']);
    expect(new Set(s.map((x) => x[0])).size).toBe(3);
    expect(p.days.at(-1)!.items.map((i) => i.kind)).toEqual(['abschluss']);
  });

  it('wiederholt Kapitel frühestens eine Woche später', () => {
    const p = buildStudyPlan(base);
    for (const d of p.days)
      for (const it of d.items.filter((i) => i.kind === 'wiederholung')) {
        const learned = p.days.filter((x) => x.items.some((i) => i.kind === 'kapitel' && i.lessonId === it.lessonId)).map((x) => x.date);
        expect(Date.parse(d.date) - Date.parse(learned.at(-1)!)).toBeGreaterThanOrEqual(7 * 86400000);
      }
  });

  it('Schwächen und Markierungen bekommen Restaufwand und Vorrang', () => {
    expect(remainingMinutes(L('x', 0, { status: 'wiederholen' }))).toBe(30);
    expect(remainingMinutes(L('x', 0, { status: 'abgeschlossen' }))).toBe(0);
    const p = buildStudyPlan(base);
    expect(p.order.indexOf('e')).toBeLessThan(p.order.indexOf('a'));
  });

  it('warnt, wenn die Zeit nicht reicht, und plant die wichtigsten zuerst', () => {
    const p = buildStudyPlan({ ...base, examDate: '2026-12-05', minutesPerDay: 45 });
    expect(p.notScheduled.length).toBeGreaterThan(0);
    expect(p.warnings.some((w) => w.includes('passen nicht'))).toBe(true);
    expect(p.order[0]).toBe('b');
  });

  it('meldet ungültige Eingaben', () => {
    expect(buildStudyPlan({ ...base, examDate: '2026-11-30' }).warnings[0]).toContain('nicht in der Zukunft');
    expect(buildStudyPlan({ ...base, weekdays: [] }).warnings[0]).toContain('keinen Lerntag');
  });
});
