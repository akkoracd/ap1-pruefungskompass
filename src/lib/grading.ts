import type { Question } from '../content/types';

/** IHK-Notenschlüssel (100-Punkte-Schlüssel) */
export function ihkGrade(p: number): { note: number; text: string } {
  if (p >= 92) return { note: 1, text: 'sehr gut' };
  if (p >= 81) return { note: 2, text: 'gut' };
  if (p >= 67) return { note: 3, text: 'befriedigend' };
  if (p >= 50) return { note: 4, text: 'ausreichend' };
  if (p >= 30) return { note: 5, text: 'mangelhaft' };
  return { note: 6, text: 'ungenügend' };
}

/** Liest eine deutsch oder englisch geschriebene Zahl: "1.024,5", "1024.5", "1 024" */
export function parseNumber(raw: string): number | null {
  let t = String(raw ?? '').trim().replace(/[\s '’€%]/g, '');
  if (!t) return null;
  const hasDot = t.includes('.'), hasComma = t.includes(',');
  if (hasDot && hasComma) {
    t = t.lastIndexOf(',') > t.lastIndexOf('.') ? t.replace(/\./g, '').replace(',', '.') : t.replace(/,/g, '');
  } else if (hasComma) {
    t = t.split(',').length > 2 ? t.replace(/,/g, '') : t.replace(',', '.');
  } else if (hasDot && (t.split('.').length > 2 || /^-?\d{1,3}\.\d{3}$/.test(t))) {
    t = t.replace(/\./g, '');
  }
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(t)) return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

/** Prüft eine Antwort. mc: Index als Zahl, num: Eingabetext */
export function isCorrect(q: Question, given: number | string | null): boolean {
  if (given === null || given === '') return false;
  if (q.kind === 'mc') return Number(given) === q.answer;
  const n = typeof given === 'number' ? given : parseNumber(given);
  if (n === null) return false;
  const tol = q.tolerance ?? Math.max(Math.abs(q.answer) * 1e-9, 1e-9);
  return Math.abs(n - q.answer) <= tol + 1e-12;
}

export function correctText(q: Question): string {
  if (q.kind === 'mc') return q.options[q.answer];
  return q.answer.toLocaleString('de-DE', { maximumFractionDigits: 6 }) + (q.unit ? ' ' + q.unit : '');
}
