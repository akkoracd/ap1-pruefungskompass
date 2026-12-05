/**
 * Gemeinsame, beim Build erzeugte Metadaten für Seiten, die im Browser mit dem
 * lokalen Lernstand rechnen (Themen-Radar, Lernplan, Karteikarten, Lernstand).
 * Nur in .astro-Dateien verwenden (nutzt astro:content).
 */
import { getCollection } from 'astro:content';
import { areas, externalStats, tasks, topics } from './data';
import { quizTaskIds, type LessonLite, type TaskLite } from './learning';
import { lessonRelevance, type LessonRelevance } from './radar';

export interface LearnerMeta {
  areas: { id: string; title: string }[];
  lessons: (LessonLite & { minutes: number })[];
  quiz: Record<string, string[]>;
  tasks: TaskLite[];
  topicArea: Record<string, string>;
  topicTitle: Record<string, string>;
  relevance: Record<string, LessonRelevance>;
  maxRelevance: number;
}

/**
 * Grobe Lernzeit eines Kapitels: gründliches Durcharbeiten (90 Wörter/min, inkl. Grafiken und Beispielen)
 * + 25 min für Wissensabfrage und Karteikarten, auf 5 min gerundet.
 */
function estimateMinutes(body: string | undefined): number {
  const words = (body ?? '').split(/\s+/).filter(Boolean).length;
  return Math.max(30, Math.round((words / 90 + 25) / 5) * 5);
}

export async function learnerMeta(): Promise<LearnerMeta> {
  const lessons = (await getCollection('lessons')).sort((a, b) => a.data.order - b.data.order || a.id.localeCompare(b.id));
  const lite = lessons.map((l) => ({
    id: l.id,
    title: l.data.title,
    area: l.data.area,
    topics: l.data.topics,
    order: l.data.order,
    minutes: estimateMinutes(l.body),
  }));
  const rel = lessonRelevance(lite, externalStats.themen);
  return {
    areas: areas.map((a) => ({ id: a.id, title: a.title })),
    lessons: lite,
    quiz: Object.fromEntries(lessons.map((l) => [l.id, quizTaskIds(l.data.topics, tasks)])),
    tasks: tasks.map((t) => ({ id: t.id, topics: t.topics, points: t.points, difficulty: t.difficulty })),
    topicArea: Object.fromEntries(topics.map((t) => [t.id, t.area])),
    topicTitle: Object.fromEntries(topics.map((t) => [t.id, t.title])),
    relevance: Object.fromEntries(rel),
    maxRelevance: Math.max(1, ...[...rel.values()].map((r) => r.punkte)),
  };
}

export const toJsonScript = (v: unknown) => JSON.stringify(v).replace(/</g, '\\u003c');
