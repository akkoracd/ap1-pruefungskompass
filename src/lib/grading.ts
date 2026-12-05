/**
 * Bewertungslogik für Aufgaben und Prüfungssimulationen.
 * Reine Funktionen, im Browser und in Tests nutzbar.
 */
import { compressIPv6, isValidIPv6 } from './network';
import type { Task, TaskField } from './schemas';

/* --------------------------- IHK-Notenschlüssel --------------------------- */

/**
 * Bundeseinheitlicher 100-Punkte-Schlüssel der IHKs (Notenstufen).
 * Quelle: z. B. IHK Pfalz / IHK Heilbronn-Franken, „Notenschlüssel“ (abgerufen 12/2026).
 */
export const IHK_NOTENSTUFEN = [
  { min: 92, note: 1, label: 'sehr gut' },
  { min: 81, note: 2, label: 'gut' },
  { min: 67, note: 3, label: 'befriedigend' },
  { min: 50, note: 4, label: 'ausreichend' },
  { min: 30, note: 5, label: 'mangelhaft' },
  { min: 0, note: 6, label: 'ungenügend' },
] as const;

export function ihkNote(points100: number): { note: number; label: string } {
  const p = Math.max(0, Math.min(100, points100));
  const stufe = IHK_NOTENSTUFEN.find((s) => p >= s.min) ?? IHK_NOTENSTUFEN[5];
  return { note: stufe.note, label: stufe.label };
}

/** Rechnet erreichte Punkte auf die 100-Punkte-Skala um (eine Nachkommastelle). */
export function toHundred(score: number, max: number): number {
  if (max <= 0) return 0;
  return Math.round((score / max) * 1000) / 10;
}

/* ------------------------------ Normalisierung ----------------------------- */

export function normalizeText(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFKC')
    .replace(/[„“"'`´]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Wandelt eine deutsche oder englische Zahlenschreibweise in eine Zahl um.
 * Erlaubt: "12,5", "12.5", "1.234,56", "1 234,56", "12,5 €", "8 GiB" (Einheit wird ignoriert).
 */
export function parseNumber(raw: string): number | null {
  let s = raw.trim().replace(/[^\d,.\-\s]/g, '').replace(/\s+/g, '');
  if (!s) return null;
  const hasComma = s.includes(',');
  const hasDot = s.includes('.');
  if (hasComma && hasDot) {
    // Das zuletzt stehende Zeichen ist das Dezimaltrennzeichen.
    if (s.lastIndexOf(',') > s.lastIndexOf('.')) s = s.replace(/\./g, '').replace(',', '.');
    else s = s.replace(/,/g, '');
  } else if (hasComma) {
    // Mehrere Kommas = englische Tausendertrennung (1,234,567), ein Komma = deutsches Dezimalkomma
    s = (s.match(/,/g) ?? []).length > 1 ? s.replace(/,/g, '') : s.replace(',', '.');
  } else if (hasDot && (s.match(/\./g) ?? []).length > 1) {
    // Mehrere Punkte = deutsche Tausendertrennung (1.234.567).
    // Ein einzelner Punkt gilt immer als Dezimalpunkt: "3.638" = 3,638 (nicht 3638).
    s = s.replace(/\./g, '');
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

export function checkField(field: TaskField, input: string): boolean {
  const answers = Array.isArray(field.answer) ? field.answer : [field.answer];
  const value = input ?? '';
  switch (field.kind) {
    case 'number': {
      const n = parseNumber(value);
      if (n === null) return false;
      const tol = field.tolerance ?? 0.01;
      return answers.some((a) => {
        const expected = typeof a === 'number' ? a : parseNumber(String(a));
        return expected !== null && Math.abs(n - expected) <= tol;
      });
    }
    case 'ipv6': {
      if (!isValidIPv6(value)) return false;
      const c = compressIPv6(value);
      return answers.some((a) => isValidIPv6(String(a)) && compressIPv6(String(a)) === c);
    }
    case 'ip':
      return answers.some((a) => String(a).replace(/\s/g, '') === value.replace(/\s/g, ''));
    case 'text':
    default:
      return answers.some((a) => normalizeText(String(a)) === normalizeText(value));
  }
}

/* --------------------------------- Bewertung -------------------------------- */

export type TaskResponse =
  | { type: 'single'; choice: string | null }
  | { type: 'multi'; choices: string[] }
  | { type: 'fields'; values: Record<string, string> }
  | { type: 'match'; values: Record<string, string> }
  | { type: 'text'; text: string; criteria: string[] };

export interface TaskResult {
  taskId: string;
  score: number;
  max: number;
  /** Detailergebnisse je Option/Feld/Paar/Kriterium (true = richtig). */
  details: Record<string, boolean>;
  /** Selbstbewertet (Freitext) – wird in der Auswertung gekennzeichnet. */
  selfAssessed: boolean;
}

const round = (n: number) => Math.round(n * 100) / 100;

export function scoreTask(task: Task, response: TaskResponse): TaskResult {
  const base = { taskId: task.id, max: task.points, selfAssessed: false };
  switch (task.type) {
    case 'single': {
      const r = response.type === 'single' ? response.choice : null;
      const ok = r === task.correct;
      return { ...base, score: ok ? task.points : 0, details: { [task.correct]: ok } };
    }
    case 'multi': {
      // Teilpunkte: (richtig gewählt − falsch gewählt) / Anzahl richtiger Optionen, nie unter 0.
      const chosen = new Set(response.type === 'multi' ? response.choices : []);
      const correct = new Set(task.correct);
      let hits = 0;
      let wrong = 0;
      const details: Record<string, boolean> = {};
      for (const o of task.options) {
        const isCorrect = correct.has(o.id);
        const isChosen = chosen.has(o.id);
        details[o.id] = isCorrect === isChosen;
        if (isChosen && isCorrect) hits++;
        if (isChosen && !isCorrect) wrong++;
      }
      const ratio = Math.max(0, (hits - wrong) / correct.size);
      return { ...base, score: round(ratio * task.points), details };
    }
    case 'fields': {
      const values = response.type === 'fields' ? response.values : {};
      const totalWeight = task.fields.reduce((s, f) => s + (f.points ?? 1), 0);
      let got = 0;
      const details: Record<string, boolean> = {};
      for (const f of task.fields) {
        const ok = checkField(f, values[f.id] ?? '');
        details[f.id] = ok;
        if (ok) got += f.points ?? 1;
      }
      return { ...base, score: round((got / totalWeight) * task.points), details };
    }
    case 'match': {
      const values = response.type === 'match' ? response.values : {};
      let got = 0;
      const details: Record<string, boolean> = {};
      task.pairs.forEach((p, i) => {
        const ok = values[String(i)] === p.right;
        details[String(i)] = ok;
        if (ok) got++;
      });
      return { ...base, score: round((got / task.pairs.length) * task.points), details };
    }
    case 'text': {
      const ticked = new Set(response.type === 'text' ? response.criteria : []);
      let got = 0;
      const details: Record<string, boolean> = {};
      task.criteria.forEach((c, i) => {
        const ok = ticked.has(String(i));
        details[String(i)] = ok;
        if (ok) got += c.points;
      });
      return { ...base, score: Math.min(task.points, round(got)), details, selfAssessed: true };
    }
  }
}

/* ------------------------------ Schwächenanalyse ---------------------------- */

export interface TopicScore {
  topic: string;
  score: number;
  max: number;
  ratio: number;
}

export function scoresByTopic(tasks: Task[], results: TaskResult[]): TopicScore[] {
  const byId = new Map(tasks.map((t) => [t.id, t]));
  const agg = new Map<string, { score: number; max: number }>();
  for (const r of results) {
    const t = byId.get(r.taskId);
    if (!t) continue;
    // Punkte einer Aufgabe werden gleichmäßig auf ihre Themen verteilt.
    const share = 1 / t.topics.length;
    for (const topic of t.topics) {
      const a = agg.get(topic) ?? { score: 0, max: 0 };
      a.score += r.score * share;
      a.max += r.max * share;
      agg.set(topic, a);
    }
  }
  return [...agg.entries()]
    .map(([topic, a]) => ({ topic, score: round(a.score), max: round(a.max), ratio: a.max ? a.score / a.max : 0 }))
    .sort((a, b) => a.ratio - b.ratio);
}
