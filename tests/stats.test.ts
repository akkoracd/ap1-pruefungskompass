import { describe, expect, it } from 'vitest';
import { computeExamStats } from '../src/lib/stats';
import { ExamMetaSchema, type Topic } from '../src/lib/schemas';

// Rein synthetische Testdaten zur Prüfung der Rechenlogik – keine echten Prüfungen.
const topics: Topic[] = [
  { id: 'subnetting', title: 'Subnetting', area: 'netzwerk', tracks: ['ap1'], katalog: 'IL', relevance: 'kern', summary: '' },
  { id: 'raid', title: 'RAID', area: 'hardware', tracks: ['ap1'], katalog: 'SI', relevance: 'kern', summary: '' },
  { id: 'nutzwertanalyse', title: 'Nutzwertanalyse', area: 'wirtschaft', tracks: ['ap1'], katalog: 'WI', relevance: 'kern', summary: '' },
];
const quelle = { art: 'original' as const, bezug: 'Testfixture', rechte: 'synthetisch' };
const exams = [
  ExamMetaSchema.parse({ id: 'fixture-a', track: 'ap1', sessionId: '2023-herbst', quelle, aufgaben: [
    { nr: '1', punkte: 10, themen: ['subnetting'] },
    { nr: '2', punkte: 10, themen: ['raid', 'subnetting'] },
  ] }),
  ExamMetaSchema.parse({ id: 'fixture-b', track: 'ap1', sessionId: '2024-fruehjahr', quelle, aufgaben: [
    { nr: '1', punkte: 20, themen: ['nutzwertanalyse'] },
  ] }),
];

describe('Prüfungsstatistik', () => {
  it('liefert bei leerer Datenbasis leere Ergebnisse', () => {
    const s = computeExamStats([], topics);
    expect(s.examCount).toBe(0);
    expect(s.byTopic).toHaveLength(0);
  });

  it('verteilt Punkte gleichmäßig auf Themen und zählt Prüfungen', () => {
    const s = computeExamStats(exams, topics);
    expect(s.examCount).toBe(2);
    expect(s.taskCount).toBe(3);
    expect(s.totalPoints).toBe(40);
    const sub = s.byTopic.find((t) => t.topic === 'subnetting')!;
    expect(sub.points).toBe(15);
    expect(sub.tasks).toBe(2);
    expect(sub.exams).toBe(1);
    expect(sub.examShare).toBe(0.5);
    expect(sub.pointShare).toBeCloseTo(0.375);
    expect(s.byYear.map((y) => y.year)).toEqual([2023, 2024]);
    expect(s.byArea[0].area).toBe('wirtschaft');
    expect(s.byArea.find((a) => a.area === 'netzwerk')!.points).toBe(15);
  });

  it('wirft bei unbekannten Themen', () => {
    const bad = [{ ...exams[0], aufgaben: [{ nr: '1', punkte: 5, themen: ['gibt-es-nicht'] }] }];
    expect(() => computeExamStats(bad, topics)).toThrow(/Unbekanntes Thema/);
  });
});
