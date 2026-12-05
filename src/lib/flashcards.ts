/**
 * Karteikarten mit Wiederholungssystem nach dem Leitner-Prinzip.
 *
 *  - 5 Fächer. Neue Karten starten in Fach 1.
 *  - „Gewusst“ → ein Fach weiter, „Unsicher“ → Fach bleibt (frühestens morgen wieder),
 *    „Nicht gewusst“ → zurück in Fach 1 und in derselben Sitzung noch einmal.
 *  - Je höher das Fach, desto länger der Abstand bis zur nächsten Wiederholung.
 *  So kommen schwierige Karten häufiger dran, sichere seltener.
 */

export interface Flashcard {
  id: string;
  lesson: string;
  front: string;
  back: string;
  /** Herkunft: eigene Karte oder aus dem Glossar erzeugt */
  quelle: 'karte' | 'glossar';
}

export interface CardState {
  box: number;
  /** Fälligkeit als ISO-Datum (YYYY-MM-DD) */
  due: string;
  seen: number;
  wrong: number;
  last: string;
}

export type Rating = 'nicht' | 'unsicher' | 'gewusst';

/** Abstand in Tagen bis zur nächsten Wiederholung je Fach (Index = Fach). */
export const BOX_INTERVAL = [0, 1, 2, 4, 9, 21];
export const MAX_BOX = 5;

export function dayString(d: Date): string {
  const z = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}

export function addDays(day: string, days: number): string {
  const [y, m, d] = day.split('-').map(Number);
  return dayString(new Date(y, m - 1, d + days));
}

/** Neuer Zustand einer Karte nach einer Bewertung. */
export function rateCard(prev: CardState | undefined, rating: Rating, today: string): CardState {
  const box0 = prev?.box ?? 0; // 0 = noch nie gesehen
  let box: number;
  let due: string;
  if (rating === 'nicht') {
    box = 1;
    due = today;
  } else if (rating === 'unsicher') {
    box = Math.max(1, box0);
    due = addDays(today, 1);
  } else {
    box = Math.min(MAX_BOX, Math.max(1, box0) + 1);
    due = addDays(today, BOX_INTERVAL[box]);
  }
  return {
    box,
    due,
    seen: (prev?.seen ?? 0) + 1,
    wrong: (prev?.wrong ?? 0) + (rating === 'nicht' ? 1 : 0),
    last: today,
  };
}

export function isDue(state: CardState | undefined, today: string): boolean {
  return !!state && state.due <= today;
}

export interface DeckStats {
  total: number;
  neu: number;
  faellig: number;
  /** Anzahl Karten je Fach 1–5 */
  boxes: number[];
  /** Karten in Fach 4 oder 5 */
  sicher: number;
}

export function deckStats(cards: Flashcard[], states: Record<string, CardState>, today: string): DeckStats {
  const boxes = [0, 0, 0, 0, 0];
  let neu = 0;
  let faellig = 0;
  for (const c of cards) {
    const s = states[c.id];
    if (!s) {
      neu++;
      continue;
    }
    boxes[s.box - 1]++;
    if (s.due <= today) faellig++;
  }
  return { total: cards.length, neu, faellig, boxes, sicher: boxes[3] + boxes[4] };
}

/**
 * Stellt eine Lernsitzung zusammen: zuerst fällige Karten (niedriges Fach und häufig
 * falsch zuerst), danach höchstens `maxNew` neue Karten in Kapitelreihenfolge.
 */
export function buildSession(
  cards: Flashcard[],
  states: Record<string, CardState>,
  today: string,
  opts: { maxNew?: number; limit?: number; lessonOrder?: string[] } = {},
): Flashcard[] {
  const { maxNew = 10, limit = 30, lessonOrder = [] } = opts;
  const order = (l: string) => {
    const i = lessonOrder.indexOf(l);
    return i === -1 ? 999 : i;
  };
  const due = cards
    .filter((c) => isDue(states[c.id], today))
    .sort((a, b) => {
      const sa = states[a.id];
      const sb = states[b.id];
      return sa.box - sb.box || sb.wrong - sa.wrong || sa.due.localeCompare(sb.due) || a.id.localeCompare(b.id);
    });
  const fresh = cards
    .filter((c) => !states[c.id])
    .sort((a, b) => order(a.lesson) - order(b.lesson) || (a.quelle === b.quelle ? 0 : a.quelle === 'karte' ? -1 : 1) || a.id.localeCompare(b.id))
    .slice(0, maxNew);
  return [...due, ...fresh].slice(0, limit);
}

/** Karte nach „Nicht gewusst“ später in derselben Sitzung erneut einreihen. */
export function requeue<T>(queue: T[], item: T, gap = 3): T[] {
  const q = [...queue];
  q.splice(Math.min(gap, q.length), 0, item);
  return q;
}

/** Anteil der Karten eines Kapitels, die in Fach 3 oder höher liegen (0–1). */
export function lessonCardMastery(cards: Flashcard[], states: Record<string, CardState>, lesson: string): { total: number; sicher: number } {
  const own = cards.filter((c) => c.lesson === lesson);
  return { total: own.length, sicher: own.filter((c) => (states[c.id]?.box ?? 0) >= 3).length };
}
