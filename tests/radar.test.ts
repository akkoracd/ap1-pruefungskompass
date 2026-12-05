import { describe, expect, it } from 'vitest';
import { externalStats } from '../src/lib/data';
import { clusterRows, combinedMastery, lessonRelevance, priority, priorityReason } from '../src/lib/radar';
import type { Mastery } from '../src/lib/learning';

describe('Externe Prüfungsauswertung', () => {
  it('ist als extern gekennzeichnet und nennt Quelle, Stand und Einschränkungen', () => {
    expect(externalStats.quelle.art).toBe('extern');
    expect(externalStats.quelle.url).toMatch(/^https:\/\//);
    expect(externalStats.quelle.einschraenkungen.length).toBeGreaterThan(0);
  });

  it('umfasst 11 Prüfungen von Herbst 2021 bis Herbst 2026', () => {
    const p = externalStats.pruefungen;
    expect(p).toHaveLength(11);
    expect(p[0].label).toBe('Herbst 2021');
    expect(p.at(-1)!.label).toBe('Herbst 2026');
  });

  it('Clusterpunkte ergeben höchstens 11 × 100 Punkte (Plausibilität)', () => {
    const sum = externalStats.cluster.reduce((s, c) => s + c.punkte, 0);
    expect(sum).toBe(1097);
    expect(sum).toBeLessThanOrEqual(1100);
  });

  it('kein Thema kommt in mehr Prüfungen vor, als ausgewertet wurden', () => {
    for (const r of [...externalStats.cluster, ...externalStats.themen]) expect(r.pruefungen).toBeLessThanOrEqual(11);
  });
});

describe('Radar-Berechnungen', () => {
  it('berechnet Quote und Punkte je Prüfung und sortiert nach Punkten', () => {
    const rows = clusterRows(
      [
        { name: 'A', pruefungen: 5, punkte: 20, topics: [] },
        { name: 'B', pruefungen: 11, punkte: 110, topics: [] },
      ],
      11,
    );
    expect(rows[0].name).toBe('B');
    expect(rows[0].quote).toBe(1);
    expect(rows[0].jePruefung).toBe(10);
    expect(rows[1].quote).toBeCloseTo(5 / 11);
  });

  it('ordnet Einzelthemen über gemeinsame Themen-IDs genau einmal einem Kapitel zu', () => {
    const rel = lessonRelevance(
      [{ id: 'db', topics: ['er-modell', 'sql-select'] }],
      [
        { name: 'ERM', pruefungen: 6, punkte: 42, topics: ['er-modell'] },
        { name: 'SQL', pruefungen: 3, punkte: 26, topics: ['sql-select', 'sql-dml'] },
        { name: 'RAID', pruefungen: 2, punkte: 11, topics: ['raid'] },
      ],
    ).get('db')!;
    expect(rel.punkte).toBe(68);
    expect(rel.maxPruefungen).toBe(6);
    expect(rel.themen.map((t) => t.name)).toEqual(['ERM', 'SQL']);
  });

  it('fasst den persönlichen Stand punktgewichtet zusammen', () => {
    const m = new Map<string, Mastery>([
      ['a', { key: 'a', score: 3, max: 4, ratio: 0.75, attempts: 1, level: 'solide' }],
      ['b', { key: 'b', score: 1, max: 4, ratio: 0.25, attempts: 2, level: 'lernbedarf' }],
    ]);
    expect(combinedMastery(['a', 'b', 'c'], m)).toEqual({ ratio: 0.5, attempts: 3 });
    expect(combinedMastery(['c'], m).ratio).toBeNull();
  });

  it('priorisiert prüfungsstarke Schwächen vor beherrschten Kapiteln', () => {
    const weak = priority({ lesson: 'x', weight: 1, ratio: 0.3, status: 'wiederholen', flagged: false });
    const unknown = priority({ lesson: 'y', weight: 1, ratio: null, status: 'offen', flagged: false });
    const done = priority({ lesson: 'z', weight: 1, ratio: 0.95, status: 'abgeschlossen', flagged: false });
    const smallWeak = priority({ lesson: 'w', weight: 0.1, ratio: 0.3, status: 'gelesen', flagged: false });
    expect(weak).toBeGreaterThan(unknown);
    expect(unknown).toBeGreaterThan(smallWeak);
    expect(smallWeak).toBeGreaterThan(done);
    expect(priority({ lesson: 'f', weight: 1, ratio: 0, status: 'wiederholen', flagged: true })).toBeLessThanOrEqual(1);
  });

  it('begründet Empfehlungen verständlich', () => {
    const text = priorityReason(
      { lesson: 'db', weight: 1, ratio: null, status: 'offen', flagged: true },
      { lesson: 'db', punkte: 42, maxPruefungen: 6, themen: [{ name: 'ERM', pruefungen: 6, punkte: 42 }] },
    );
    expect(text).toContain('ERM: 42 P. in 6 Prüfungen');
    expect(text).toContain('markiert');
    expect(text).toContain('noch nicht geübt');
  });
});
