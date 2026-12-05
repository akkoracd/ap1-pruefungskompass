import { describe, expect, it } from 'vitest';
import { archiveYears, simulations, tasks, topics, validateReferences } from '../src/lib/data';
import { checkField, scoreTask, type TaskResponse } from '../src/lib/grading';

describe('Inhaltsdaten', () => {
  it('hat keine Referenzfehler', () => {
    expect(validateReferences()).toEqual([]);
  });

  it('enthält jedes Jahr von 2000 bis 2026 genau einmal', () => {
    const years = archiveYears.map((y) => y.year);
    expect(years).toEqual(Array.from({ length: 27 }, (_, i) => 2000 + i));
  });

  it('kennzeichnet alle Aufgaben als eigene Aufgaben', () => {
    expect(tasks.every((t) => t.origin === 'eigen')).toBe(true);
  });

  it('hat eindeutige Themen-IDs', () => {
    expect(new Set(topics.map((t) => t.id)).size).toBe(topics.length);
  });

  it('jede Simulation umfasst genau 100 Punkte', () => {
    for (const s of simulations) {
      const sum = s.sections.flatMap((x) => x.tasks).reduce((acc, id) => acc + tasks.find((t) => t.id === id)!.points, 0);
      expect(sum, s.id).toBe(100);
    }
  });

  it('Musterlösungen erreichen bei jeder automatisch bewerteten Aufgabe die volle Punktzahl', () => {
    for (const t of tasks) {
      let r: TaskResponse | null = null;
      if (t.type === 'single') r = { type: 'single', choice: t.correct };
      if (t.type === 'multi') r = { type: 'multi', choices: t.correct };
      if (t.type === 'fields')
        r = { type: 'fields', values: Object.fromEntries(t.fields.map((f) => [f.id, String(Array.isArray(f.answer) ? f.answer[0] : f.answer)])) };
      if (t.type === 'match') r = { type: 'match', values: Object.fromEntries(t.pairs.map((p, i) => [String(i), p.right])) };
      if (t.type === 'text') r = { type: 'text', text: '', criteria: t.criteria.map((_, i) => String(i)) };
      expect(scoreTask(t, r!).score, t.id).toBe(t.points);
    }
  });

  it('Feldantworten sind in sich konsistent (deutsche Schreibweise wird erkannt)', () => {
    for (const t of tasks) {
      if (t.type !== 'fields') continue;
      for (const f of t.fields) {
        if (f.kind !== 'number') continue;
        const a = Array.isArray(f.answer) ? f.answer[0] : f.answer;
        expect(checkField(f, String(a).replace('.', ',')), `${t.id}/${f.id}`).toBe(true);
      }
    }
  });
});
