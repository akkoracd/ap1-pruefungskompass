/**
 * Orientierungshilfe für Freitextaufgaben.
 *
 * Prüft nur, ob zu jedem Bewertungskriterium ein passender Begriff (Wortstamm)
 * in der Antwort vorkommt. Das ist bewusst transparent und begrenzt:
 *  - Ein gefundener Begriff beweist kein Verständnis.
 *  - Eine richtige Antwort mit anderen Worten wird nicht erkannt.
 * Die Punkte vergibt deshalb immer die lernende Person selbst (Selbstbewertung).
 */
import { normalize } from './search';

export interface CriterionLite {
  text: string;
  points: number;
  keywords: string[];
}

export interface CriterionHint {
  index: number;
  hit: boolean;
  /** Gefundene Begriffe in der Schreibweise der Aufgabe. */
  found: string[];
}

export interface FreetextAnalysis {
  words: number;
  hints: CriterionHint[];
  /** Punkte der Kriterien, zu denen ein Begriff gefunden wurde (nur Orientierung). */
  orientation: number;
  max: number;
  /** Zu kurze Antworten werden nicht analysiert. */
  tooShort: boolean;
}

export const MIN_WORDS = 4;

export function analyzeAnswer(text: string, criteria: CriterionLite[]): FreetextAnalysis {
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const max = criteria.reduce((s, c) => s + c.points, 0);
  const tooShort = words < MIN_WORDS;
  // Leerzeichen am Rand, damit Begriffe wie „wie “ auch am Anfang/Ende greifen
  const hay = ` ${normalize(text).replace(/\s+/g, ' ')} `;
  const hints = criteria.map((c, index) => {
    const found = tooShort ? [] : c.keywords.filter((k) => hay.includes(normalize(k)));
    return { index, hit: found.length > 0, found };
  });
  const orientation = hints.reduce((s, h) => s + (h.hit ? criteria[h.index].points : 0), 0);
  return { words, hints, orientation, max, tooShort };
}
