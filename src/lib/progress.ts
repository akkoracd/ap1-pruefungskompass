/**
 * Lernfortschritt im Browser (localStorage).
 * Bewusst hinter einer kleinen Schnittstelle gekapselt: Für Benutzerkonten und
 * Cloud-Synchronisierung kann später eine zweite Implementierung (z. B. per API)
 * ergänzt werden, ohne die UI-Komponenten zu ändern.
 */

import type { CardState, Rating } from './flashcards';
import { rateCard } from './flashcards';

export interface TaskAttempt {
  score: number;
  max: number;
  at: string;
  selfAssessed?: boolean;
}

export interface SimulationAttempt {
  simulationId: string;
  at: string;
  score: number;
  max: number;
  points100: number;
  note: number;
  byTopic: { topic: string; score: number; max: number }[];
}

export interface ProgressData {
  version: 1;
  lessonsRead: Record<string, string>;
  tasks: Record<string, TaskAttempt[]>;
  simulations: SimulationAttempt[];
  /** Als schwierig markierte Kapitel (Slug → Zeitpunkt). Seit v0.2, optional für alte Exporte. */
  flaggedLessons?: Record<string, string>;
  /** Karteikarten: Zustand je Karte (seit v0.3, optional für alte Exporte). */
  cards?: Record<string, CardState>;
  /** Persönlicher Lernplan (seit v0.3). */
  plan?: PlanSettings;
  /** Statistik der Rechentrainer – nur in Exportdateien (seit v0.4), im Browser unter eigenen Schlüsseln. */
  trainers?: Record<string, unknown>;
}

/** Einstellungen des Lernplans – der Plan selbst wird daraus jederzeit neu berechnet. */
export interface PlanSettings {
  /** Prüfungsdatum YYYY-MM-DD */
  examDate: string;
  /** Lerntage: 0 = Sonntag … 6 = Samstag */
  weekdays: number[];
  /** Lernzeit je Lerntag in Minuten */
  minutesPerDay: number;
  /** Tag, an dem der Plan erstellt wurde (YYYY-MM-DD) */
  created: string;
  /** Als erledigt markierte Planeinträge (Schlüssel „Datum|Eintrag“) */
  done?: Record<string, string>;
}

export interface ProgressStore {
  load(): ProgressData;
  save(data: ProgressData): void;
  reset(): void;
}

const KEY = 'kompass:progress:v1';
const empty = (): ProgressData => ({ version: 1, lessonsRead: {}, tasks: {}, simulations: [], flaggedLessons: {}, cards: {} });

export const localProgressStore: ProgressStore = {
  load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return empty();
      const data = JSON.parse(raw) as ProgressData;
      return data && data.version === 1 ? { ...empty(), ...data } : empty();
    } catch {
      return empty();
    }
  },
  save(data) {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      /* Speicher voll oder deaktiviert – Fortschritt bleibt nur für diese Sitzung */
    }
  },
  reset() {
    try {
      localStorage.removeItem(KEY);
    } catch {}
  },
};

export function recordTask(id: string, attempt: TaskAttempt, store: ProgressStore = localProgressStore) {
  const d = store.load();
  (d.tasks[id] ??= []).push(attempt);
  if (d.tasks[id].length > 20) d.tasks[id] = d.tasks[id].slice(-20);
  store.save(d);
}

export function recordLesson(slug: string, store: ProgressStore = localProgressStore) {
  const d = store.load();
  d.lessonsRead[slug] = new Date().toISOString();
  store.save(d);
}

export function recordSimulation(a: SimulationAttempt, store: ProgressStore = localProgressStore) {
  const d = store.load();
  d.simulations.push(a);
  store.save(d);
}

export function toggleFlag(slug: string, store: ProgressStore = localProgressStore): boolean {
  const d = store.load();
  d.flaggedLessons ??= {};
  const on = !d.flaggedLessons[slug];
  if (on) d.flaggedLessons[slug] = new Date().toISOString();
  else delete d.flaggedLessons[slug];
  store.save(d);
  return on;
}

/** Letzter Versuch je Aufgabe. */
export function latestAttempts(d: ProgressData): Record<string, TaskAttempt> {
  const out: Record<string, TaskAttempt> = {};
  for (const [id, list] of Object.entries(d.tasks)) if (list.length) out[id] = list[list.length - 1];
  return out;
}

/** Bewertung einer Karteikarte speichern; liefert den neuen Zustand. */
export function recordCard(id: string, rating: Rating, today: string, store: ProgressStore = localProgressStore): CardState {
  const d = store.load();
  d.cards ??= {};
  const next = rateCard(d.cards[id], rating, today);
  d.cards[id] = next;
  store.save(d);
  return next;
}

export function savePlan(plan: PlanSettings | undefined, store: ProgressStore = localProgressStore) {
  const d = store.load();
  if (plan) d.plan = plan;
  else delete d.plan;
  store.save(d);
}
