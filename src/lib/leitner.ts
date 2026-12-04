/** Lernkartei nach Leitner: 5 Fächer, je höher das Fach, desto später die Wiederholung. */
export const BOX_DAYS = [0, 1, 3, 7, 14] as const; // Fach 1 … 5
export const DAY = 86_400_000;

export interface CardState {
  box: number; // 1–5
  due: number; // Zeitstempel (ms)
  seen: number;
}

/** Beginn des Tages (lokal) – Karten sind „heute fällig“, wenn due ≤ Tagesende */
export const endOfDay = (now: number) => {
  const d = new Date(now);
  d.setHours(23, 59, 59, 999);
  return d.getTime();
};

export function review(state: CardState | undefined, known: boolean, now: number): CardState {
  // Neue Karten starten in Fach 1; gewusst → ein Fach weiter, nicht gewusst → zurück in Fach 1
  const box = known ? Math.min((state?.box ?? 1) + 1, 5) : 1;
  const days = BOX_DAYS[box - 1];
  return { box, due: now + days * DAY, seen: (state?.seen ?? 0) + 1 };
}

export const isDue = (s: CardState | undefined, now: number) => !s || s.due <= endOfDay(now);
