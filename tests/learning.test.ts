import { describe, expect, it } from 'vitest';
import {
  areaMastery,
  dueTaskIds,
  lessonStatus,
  masteryLevel,
  pickTraining,
  quizTaskIds,
  recommendations,
  topicMastery,
  type LessonLite,
  type TaskLite,
} from '../src/lib/learning';
import type { ProgressData } from '../src/lib/progress';

const tasks: TaskLite[] = [
  { id: 'a1', topics: ['subnetting'], difficulty: 1, points: 4 },
  { id: 'a2', topics: ['subnetting'], difficulty: 2, points: 4 },
  { id: 'b1', topics: ['raid'], difficulty: 1, points: 2 },
  { id: 'c1', topics: ['dsgvo'], difficulty: 3, points: 3 },
];
const lessons: LessonLite[] = [
  { id: 'sub', title: 'Subnetting', area: 'netzwerk', topics: ['subnetting'], order: 1 },
  { id: 'raid', title: 'RAID', area: 'hardware', topics: ['raid'], order: 1 },
  { id: 'dsgvo', title: 'DSGVO', area: 'sicherheit', topics: ['dsgvo'], order: 1 },
];
const topicArea = { subnetting: 'netzwerk', raid: 'hardware', dsgvo: 'sicherheit' };
const now = new Date('2026-12-10T12:00:00Z');
const at = (days: number) => new Date(now.getTime() - days * 86400000).toISOString();
const base = (): ProgressData => ({ version: 1, lessonsRead: {}, tasks: {}, simulations: [], flaggedLessons: {} });
const quiz = { sub: ['a1', 'a2'], raid: ['b1'], dsgvo: ['c1'] };

describe('Lernlogik', () => {
  it('ordnet Beherrschungsstufen nach IHK-Grenzen zu', () => {
    expect(masteryLevel(null)).toBe('offen');
    expect(masteryLevel(0.81)).toBe('beherrscht');
    expect(masteryLevel(0.8)).toBe('solide');
    expect(masteryLevel(0.67)).toBe('solide');
    expect(masteryLevel(0.66)).toBe('lernbedarf');
  });

  it('wählt die Wissensabfrage nach Schwierigkeit', () => {
    expect(quizTaskIds(['subnetting'], tasks)).toEqual(['a1', 'a2']);
    expect(quizTaskIds(['subnetting', 'raid'], tasks, 2)).toEqual(['a1', 'b1']);
  });

  it('bestimmt den Kapitelstatus', () => {
    const d = base();
    expect(lessonStatus('sub', quiz.sub, d)).toBe('offen');
    d.lessonsRead.sub = at(1);
    expect(lessonStatus('sub', quiz.sub, d)).toBe('gelesen');
    d.tasks.a1 = [{ score: 4, max: 4, at: at(0) }];
    d.tasks.a2 = [{ score: 0, max: 4, at: at(0) }];
    expect(lessonStatus('sub', quiz.sub, d)).toBe('wiederholen');
    d.tasks.a2.push({ score: 3, max: 4, at: at(0) });
    expect(lessonStatus('sub', quiz.sub, d)).toBe('abgeschlossen');
  });

  it('berechnet Beherrschung je Thema und Bereich inkl. Simulationen', () => {
    const d = base();
    d.tasks.a1 = [{ score: 4, max: 4, at: at(0) }];
    d.simulations.push({ simulationId: 'x', at: at(0), score: 1, max: 5, points100: 20, note: 6, byTopic: [{ topic: 'subnetting', score: 1, max: 4 }] });
    const m = topicMastery(tasks, d).get('subnetting')!;
    expect(m.ratio).toBeCloseTo(5 / 8);
    expect(m.level).toBe('lernbedarf');
    expect(areaMastery(topicArea, topicMastery(tasks, d)).get('netzwerk')!.ratio).toBeCloseTo(5 / 8);
  });

  it('erkennt fällige Wiederholungen', () => {
    const d = base();
    d.tasks.a1 = [{ score: 4, max: 4, at: at(10) }]; // alt → fällig
    d.tasks.a2 = [{ score: 4, max: 4, at: at(1) }]; // frisch, gut → nicht fällig
    d.tasks.b1 = [{ score: 0, max: 2, at: at(1) }]; // schwach → fällig
    expect(dueTaskIds(tasks, d, now).sort()).toEqual(['a1', 'b1']);
  });

  it('priorisiert Empfehlungen: markiert vor wiederholen vor Schwäche vor neu', () => {
    const d = base();
    d.flaggedLessons = { dsgvo: at(1) };
    d.lessonsRead.sub = at(2);
    d.tasks.a1 = [{ score: 0, max: 4, at: at(1) }];
    d.tasks.a2 = [{ score: 1, max: 4, at: at(1) }];
    const r = recommendations(lessons, quiz, tasks, d, now);
    expect(r[0]).toMatchObject({ kind: 'markiert', lessonId: 'dsgvo' });
    expect(r[1]).toMatchObject({ kind: 'wiederholen', lessonId: 'sub' });
    expect(r.some((x) => x.kind === 'weiter' && x.lessonId === 'raid')).toBe(true);
    expect(new Set(r.filter((x) => x.lessonId).map((x) => x.lessonId)).size).toBe(r.filter((x) => x.lessonId).length);
  });

  it('wählt Trainingsaufgaben je Modus', () => {
    const d = base();
    d.tasks.a1 = [{ score: 1, max: 4, at: at(1) }];
    const o = { count: 10, topicArea, lessons, now, rng: () => 0.5 };
    expect(pickTraining(tasks, d, { ...o, mode: 'neu' }).sort()).toEqual(['a2', 'b1', 'c1']);
    expect(pickTraining(tasks, d, { ...o, mode: 'schwaechen' })).toEqual(['a1', 'a2']);
    expect(pickTraining(tasks, d, { ...o, mode: 'wiederholung' })).toEqual(['a1']);
    expect(pickTraining(tasks, d, { ...o, mode: 'zufall', area: 'hardware' })).toEqual(['b1']);
    expect(pickTraining(tasks, d, { ...o, mode: 'markiert' })).toEqual([]);
    const mix = pickTraining(tasks, d, { ...o, mode: 'pruefungsmix', count: 3 });
    expect(new Set(mix.map((id) => topicArea[tasks.find((t) => t.id === id)!.topics[0] as keyof typeof topicArea])).size).toBe(3);
  });
});
