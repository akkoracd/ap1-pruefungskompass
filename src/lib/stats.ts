/**
 * Statistik über ausgewertete Originalprüfungen.
 * Es werden ausschließlich Daten aus src/data/archive/exams/*.json verwendet –
 * keine Schätzungen, keine erfundenen Werte. Ohne Daten ist das Ergebnis leer.
 */
import type { ExamMeta, Topic } from './schemas';

export interface TopicStat {
  topic: string;
  title: string;
  area: string;
  /** Anzahl Aufgaben, die dem Thema zugeordnet sind. */
  tasks: number;
  /** Anteilige Punkte (Aufgabenpunkte werden gleichmäßig auf die Themen verteilt). */
  points: number;
  /** In wie vielen verschiedenen Prüfungen das Thema vorkam. */
  exams: number;
  /** Anteil an allen ausgewerteten Punkten (0–1). */
  pointShare: number;
  /** Anteil der Prüfungen, in denen das Thema vorkam (0–1). */
  examShare: number;
  /** Jahre, in denen das Thema vorkam. */
  years: number[];
}

export interface ExamStats {
  examCount: number;
  taskCount: number;
  totalPoints: number;
  sessions: string[];
  byTopic: TopicStat[];
  byArea: { area: string; points: number; pointShare: number; tasks: number }[];
  byYear: { year: number; exams: number; points: number; areas: Record<string, number> }[];
}

export function yearOfSession(sessionId: string): number {
  const y = Number(sessionId.slice(0, 4));
  if (!Number.isInteger(y)) throw new Error(`sessionId ohne Jahr: ${sessionId}`);
  return y;
}

export function computeExamStats(exams: ExamMeta[], topics: Topic[]): ExamStats {
  const topicById = new Map(topics.map((t) => [t.id, t]));
  const topicAgg = new Map<string, { tasks: number; points: number; exams: Set<string>; years: Set<number> }>();
  const areaAgg = new Map<string, { points: number; tasks: number }>();
  const yearAgg = new Map<number, { exams: Set<string>; points: number; areas: Record<string, number> }>();
  let taskCount = 0;
  let totalPoints = 0;

  for (const exam of exams) {
    const year = yearOfSession(exam.sessionId);
    const ya = yearAgg.get(year) ?? { exams: new Set<string>(), points: 0, areas: {} };
    ya.exams.add(exam.id);
    for (const task of exam.aufgaben) {
      taskCount++;
      totalPoints += task.punkte;
      ya.points += task.punkte;
      const share = task.punkte / task.themen.length;
      const areasInTask = new Set<string>();
      for (const tid of task.themen) {
        const topic = topicById.get(tid);
        if (!topic) throw new Error(`Unbekanntes Thema "${tid}" in ${exam.id}, Aufgabe ${task.nr}`);
        const a = topicAgg.get(tid) ?? { tasks: 0, points: 0, exams: new Set<string>(), years: new Set<number>() };
        a.tasks++;
        a.points += share;
        a.exams.add(exam.id);
        a.years.add(year);
        topicAgg.set(tid, a);
        const ar = areaAgg.get(topic.area) ?? { points: 0, tasks: 0 };
        ar.points += share;
        if (!areasInTask.has(topic.area)) ar.tasks++;
        areasInTask.add(topic.area);
        areaAgg.set(topic.area, ar);
        ya.areas[topic.area] = (ya.areas[topic.area] ?? 0) + share;
      }
    }
    yearAgg.set(year, ya);
  }

  const examCount = exams.length;
  const byTopic: TopicStat[] = [...topicAgg.entries()]
    .map(([id, a]) => {
      const t = topicById.get(id)!;
      return {
        topic: id,
        title: t.title,
        area: t.area,
        tasks: a.tasks,
        points: Math.round(a.points * 10) / 10,
        exams: a.exams.size,
        pointShare: totalPoints ? a.points / totalPoints : 0,
        examShare: examCount ? a.exams.size / examCount : 0,
        years: [...a.years].sort(),
      };
    })
    .sort((x, y) => y.points - x.points || y.exams - x.exams);

  const byArea = [...areaAgg.entries()]
    .map(([area, a]) => ({
      area,
      points: Math.round(a.points * 10) / 10,
      tasks: a.tasks,
      pointShare: totalPoints ? a.points / totalPoints : 0,
    }))
    .sort((x, y) => y.points - x.points);

  const byYear = [...yearAgg.entries()]
    .map(([year, a]) => ({ year, exams: a.exams.size, points: a.points, areas: a.areas }))
    .sort((x, y) => x.year - y.year);

  return {
    examCount,
    taskCount,
    totalPoints,
    sessions: exams.map((e) => e.sessionId),
    byTopic,
    byArea,
    byYear,
  };
}

/** Verteilung eines beliebigen Aufgabenpools (z. B. eigene Übungsaufgaben) auf Bereiche. */
export function distributionByArea(items: { topics: string[]; points: number }[], topics: Topic[]) {
  const topicById = new Map(topics.map((t) => [t.id, t]));
  const agg = new Map<string, number>();
  let total = 0;
  for (const it of items) {
    const share = it.points / it.topics.length;
    for (const tid of it.topics) {
      const area = topicById.get(tid)?.area;
      if (!area) continue;
      agg.set(area, (agg.get(area) ?? 0) + share);
      total += share;
    }
  }
  return [...agg.entries()]
    .map(([area, points]) => ({ area, points: Math.round(points * 10) / 10, share: total ? points / total : 0 }))
    .sort((a, b) => b.points - a.points);
}
