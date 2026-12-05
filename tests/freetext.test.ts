import { describe, expect, it } from 'vitest';
import { analyzeAnswer } from '../src/lib/freetext';
import { tasks } from '../src/lib/data';

const criteria = [
  { text: 'Vom Netz trennen', points: 1, keywords: ['netz trennen', 'kabel'] },
  { text: 'Informieren', points: 1.5, keywords: ['informieren', 'melden'] },
  { text: 'Backups prüfen', points: 2, keywords: ['backup'] },
];

describe('Freitext-Orientierung', () => {
  it('erkennt Begriffe unabhängig von Groß-/Kleinschreibung und Umlauten', () => {
    const a = analyzeAnswer('Zuerst das KABEL ziehen, dann die IT-Abteilung informieren.', criteria);
    expect(a.hints.map((h) => h.hit)).toEqual([true, true, false]);
    expect(a.hints[0].found).toEqual(['kabel']);
    expect(a.orientation).toBe(2.5);
    expect(a.max).toBe(4.5);
  });

  it('analysiert zu kurze Antworten nicht', () => {
    const a = analyzeAnswer('Backup prüfen', criteria);
    expect(a.tooShort).toBe(true);
    expect(a.orientation).toBe(0);
  });

  it('matcht Umlaute in Begriffen und Antwort gleich (ä = ae)', () => {
    const a = analyzeAnswer('Die Verfügbarkeit ist für die Kanzlei sehr wichtig.', [{ text: 'V', points: 1, keywords: ['verfuegbar'] }]);
    expect(a.hints[0].hit).toBe(true);
  });

  it('jede Freitextaufgabe hat erwartete Inhalte, typische Fehler und Begriffe je Kriterium', () => {
    const text = tasks.filter((t) => t.type === 'text');
    expect(text.length).toBeGreaterThanOrEqual(21);
    for (const t of text) {
      if (t.type !== 'text') continue;
      expect(t.expected.length, t.id).toBeGreaterThan(0);
      expect(t.typicalErrors.length, t.id).toBeGreaterThan(0);
      for (const c of t.criteria) expect(c.keywords.length, t.id).toBeGreaterThan(0);
    }
  });

  it('die Musterlösung jeder Freitextaufgabe löst mindestens 75 % der Kriterien-Hinweise aus', () => {
    const weak: string[] = [];
    for (const t of tasks) {
      if (t.type !== 'text') continue;
      const a = analyzeAnswer(t.modelAnswer, t.criteria);
      const ratio = a.hints.filter((h) => h.hit).length / a.hints.length;
      if (ratio < 0.75) weak.push(`${t.id}: ${a.hints.filter((h) => !h.hit).map((h) => h.index).join(',')}`);
    }
    expect(weak).toEqual([]);
  });
});
