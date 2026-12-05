import { describe, expect, it } from 'vitest';
import { addDays, buildSession, deckStats, rateCard, requeue, type CardState, type Flashcard } from '../src/lib/flashcards';
import { flashcards, lessonSlugs, validateFlashcards } from '../src/lib/cards-data';

const today = '2026-12-01';
const mk = (id: string, lesson = 'raid'): Flashcard => ({ id, lesson, front: 'Frage ' + id, back: 'Antwort', quelle: 'karte' });

describe('Karteikarten: Daten', () => {
  it('sind gültig und jedem Kapitel zugeordnet', () => {
    expect(validateFlashcards()).toEqual([]);
    for (const l of lessonSlugs) expect(flashcards.filter((c) => c.lesson === l).length, l).toBeGreaterThanOrEqual(2);
  });
  it('enthält eigene Karten und Glossarkarten', () => {
    expect(flashcards.filter((c) => c.quelle === 'karte').length).toBeGreaterThanOrEqual(140);
    expect(flashcards.some((c) => c.quelle === 'glossar')).toBe(true);
  });
});

describe('Karteikarten: Leitner-System', () => {
  it('Gewusst schiebt ein Fach weiter mit wachsendem Abstand', () => {
    let s = rateCard(undefined, 'gewusst', today);
    expect([s.box, s.due]).toEqual([2, addDays(today, 2)]);
    s = rateCard(s, 'gewusst', today);
    expect([s.box, s.due]).toEqual([3, addDays(today, 4)]);
    s = rateCard({ ...s, box: 5 }, 'gewusst', today);
    expect(s.box).toBe(5);
  });
  it('Nicht gewusst setzt auf Fach 1 und heute fällig, zählt Fehler', () => {
    const s = rateCard({ box: 4, due: today, seen: 3, wrong: 0, last: today }, 'nicht', today);
    expect([s.box, s.due, s.wrong, s.seen]).toEqual([1, today, 1, 4]);
  });
  it('Unsicher behält das Fach und ist morgen fällig', () => {
    const s = rateCard({ box: 3, due: today, seen: 1, wrong: 0, last: today }, 'unsicher', today);
    expect([s.box, s.due]).toEqual([3, '2026-12-02']);
  });
  it('Datumsrechnung über Monatsgrenzen', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
  });
  it('Sitzung: erst fällige (schwierige zuerst), dann begrenzt neue Karten', () => {
    const cards = ['a', 'b', 'c', 'd', 'e'].map((x) => mk(x));
    const st: Record<string, CardState> = {
      a: { box: 3, due: today, seen: 2, wrong: 0, last: today },
      b: { box: 1, due: today, seen: 2, wrong: 2, last: today },
      c: { box: 2, due: '2026-12-09', seen: 1, wrong: 0, last: today },
    };
    expect(buildSession(cards, st, today, { maxNew: 1 }).map((c) => c.id)).toEqual(['b', 'a', 'd']);
    expect(deckStats(cards, st, today)).toMatchObject({ neu: 2, faellig: 2, boxes: [1, 1, 1, 0, 0] });
  });
  it('Nicht gewusste Karte wird in derselben Runde erneut eingereiht', () => {
    expect(requeue(['x', 'y'], 'a', 3)).toEqual(['x', 'y', 'a']);
    expect(requeue(['x', 'y', 'z', 'w'], 'a', 3)).toEqual(['x', 'y', 'z', 'a', 'w']);
  });
});
