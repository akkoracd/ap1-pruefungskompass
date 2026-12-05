/**
 * Themen-Radar: verbindet die externe Prüfungsauswertung mit Kapiteln und dem
 * persönlichen Lernstand. Reine Funktionen, damit sie im Build, im Browser und
 * in Tests gleich rechnen.
 *
 * Drei Ebenen werden bewusst getrennt gehalten:
 *  1. Prüfungshäufigkeit  – in wie vielen ausgewerteten Prüfungen ein Thema vorkam
 *  2. Prüfungspunkte      – wie viele Punkte darauf entfielen (Summe aller Prüfungen)
 *  3. Persönlicher Stand  – eigene Ergebnisse aus Aufgaben und Simulationen
 */
import type { ExternalCountRow } from './schemas';
import type { LessonLite, Mastery } from './learning';

export interface ClusterRow {
  name: string;
  pruefungen: number;
  punkte: number;
  /** Anteil der ausgewerteten Prüfungen, in denen der Cluster vorkam (0–1). */
  quote: number;
  /** Durchschnittliche Punkte je ausgewerteter Prüfung. */
  jePruefung: number;
  topics: string[];
}

export function clusterRows(rows: ExternalCountRow[], examCount: number): ClusterRow[] {
  return rows
    .map((r) => ({
      name: r.name,
      pruefungen: r.pruefungen,
      punkte: r.punkte,
      quote: examCount ? r.pruefungen / examCount : 0,
      jePruefung: examCount ? r.punkte / examCount : 0,
      topics: r.topics,
    }))
    .sort((a, b) => b.punkte - a.punkte || b.pruefungen - a.pruefungen);
}

export interface LessonRelevance {
  lesson: string;
  /** Summe der Punkte aller externen Einzelthemen mit Bezug zum Kapitel (jedes Thema einmal). */
  punkte: number;
  /** Höchste Prüfungsanzahl eines zugehörigen Einzelthemas. */
  maxPruefungen: number;
  themen: { name: string; pruefungen: number; punkte: number }[];
}

/** Ordnet die externen Einzelthemen den Kapiteln zu (über gemeinsame Themen-IDs). */
export function lessonRelevance(lessons: Pick<LessonLite, 'id' | 'topics'>[], themen: ExternalCountRow[]): Map<string, LessonRelevance> {
  const out = new Map<string, LessonRelevance>();
  for (const l of lessons) {
    const hits = themen.filter((t) => t.topics.some((x) => l.topics.includes(x)));
    out.set(l.id, {
      lesson: l.id,
      punkte: hits.reduce((s, t) => s + t.punkte, 0),
      maxPruefungen: hits.reduce((m, t) => Math.max(m, t.pruefungen), 0),
      themen: hits
        .map((t) => ({ name: t.name, pruefungen: t.pruefungen, punkte: t.punkte }))
        .sort((a, b) => b.punkte - a.punkte),
    });
  }
  return out;
}

/** Fasst den persönlichen Stand mehrerer Themen zusammen (punktgewichtet). */
export function combinedMastery(topicIds: string[], byTopic: Map<string, Mastery>): { ratio: number | null; attempts: number } {
  let s = 0;
  let m = 0;
  let n = 0;
  for (const id of new Set(topicIds)) {
    const x = byTopic.get(id);
    if (!x) continue;
    s += x.score;
    m += x.max;
    n += x.attempts;
  }
  return { ratio: m ? s / m : null, attempts: n };
}

export interface PriorityInput {
  lesson: string;
  /** Prüfungsgewicht 0–1 (Punkte relativ zum Kapitel mit den meisten Punkten). */
  weight: number;
  /** Persönlicher Stand 0–1 oder null, wenn noch nichts bearbeitet wurde. */
  ratio: number | null;
  status: 'offen' | 'gelesen' | 'wiederholen' | 'abgeschlossen';
  flagged: boolean;
}

/**
 * Priorität eines Kapitels (0–1, höher = früher lernen).
 * 55 % Prüfungsgewicht + 45 % Lernbedarf. Unbearbeitete Kapitel zählen mit
 * Lernbedarf 0,6 (unbekannt, aber vermutlich nötig). Markierte Kapitel +0,1.
 * Abgeschlossene, beherrschte Kapitel werden stark abgewertet.
 */
export function priority(p: PriorityInput): number {
  const need = p.ratio === null ? 0.6 : 1 - p.ratio;
  let score = 0.55 * p.weight + 0.45 * need;
  if (p.flagged) score += 0.1;
  if (p.status === 'wiederholen') score += 0.05;
  if (p.status === 'abgeschlossen' && (p.ratio ?? 1) >= 0.81) score *= 0.3;
  else if (p.status === 'abgeschlossen') score *= 0.6;
  return Math.max(0, Math.min(1, score));
}

/** Kurze Begründung für eine Empfehlung – in einfacher Sprache. */
export function priorityReason(p: PriorityInput, rel: LessonRelevance | undefined): string {
  const parts: string[] = [];
  const top = rel?.themen[0];
  if (top && p.weight >= 0.5) parts.push(`prüfungsstark (${top.name}: ${top.punkte} P. in ${top.pruefungen} Prüfungen)`);
  else if (top) parts.push(`kam vor (${top.name}: ${top.pruefungen}×)`);
  if (p.flagged) parts.push('von dir als schwierig markiert');
  if (p.status === 'wiederholen') parts.push('Wissensabfrage unter 67 %');
  else if (p.ratio === null) parts.push('noch nicht geübt');
  else if (p.ratio < 0.67) parts.push(`dein Stand: ${Math.round(p.ratio * 100)} %`);
  return parts.join(' · ');
}
