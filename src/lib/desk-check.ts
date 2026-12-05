/**
 * Schreibtischtest-Trainer: Jedes Programm liegt als Pseudocode (Anzeige) und als
 * gleichwertige TypeScript-Funktion (Berechnung der Wertetabelle) vor. Die Tests
 * prüfen die Tabellen gegen unabhängig nachgerechnete Werte.
 */

export type Cell = number | boolean | string;
export interface DeskColumn {
  key: string;
  label: string;
  /** Spalte ist vorgegeben (z. B. Schleifenzähler) und muss nicht ausgefüllt werden. */
  given?: boolean;
}
export interface DeskProgram {
  id: string;
  title: string;
  level: 1 | 2 | 3;
  code: string;
  hint: string;
  columns: DeskColumn[];
  rows: () => Record<string, Cell>[];
  output: () => string;
}

const sumOdd = () => {
  let summe = 0;
  const rows: Record<string, Cell>[] = [];
  for (let i = 1; i <= 5; i++) {
    const ungerade = i % 2 === 1;
    if (ungerade) summe += i;
    rows.push({ i, bed: ungerade, summe });
  }
  return { rows, out: String(summe) };
};

const quersumme = () => {
  let n = 4071;
  let q = 0;
  let k = 0;
  const rows: Record<string, Cell>[] = [];
  while (n > 0) {
    const z = n % 10;
    q += z;
    n = Math.floor(n / 10);
    k += 1;
    rows.push({ k, z, q, n });
  }
  return { rows, out: `${q}, ${k}` };
};

const maximum = () => {
  const zahlen = [8, 3, 11, 11, 6];
  let max = zahlen[0];
  let pos = 0;
  const rows: Record<string, Cell>[] = [];
  for (let i = 1; i <= 4; i++) {
    const groesser = zahlen[i] > max;
    if (groesser) {
      max = zahlen[i];
      pos = i;
    }
    rows.push({ i, wert: zahlen[i], bed: groesser, max, pos });
  }
  return { rows, out: `${max}, ${pos}` };
};

const verzweigung = () => {
  let x = 1;
  const rows: Record<string, Cell>[] = [];
  for (let i = 1; i <= 5; i++) {
    const gerade = i % 2 === 0;
    x = gerade ? x * i : x + i;
    rows.push({ i, bed: gerade, x });
  }
  return { rows, out: String(x) };
};

const bubble = () => {
  const liste = [7, 4, 9, 2];
  const n = liste.length;
  const rows: Record<string, Cell>[] = [];
  for (let d = 1; d <= n - 1; d++) {
    let tausche = 0;
    for (let j = 0; j <= n - 1 - d; j++) {
      if (liste[j] > liste[j + 1]) {
        [liste[j], liste[j + 1]] = [liste[j + 1], liste[j]];
        tausche++;
      }
    }
    rows.push({ d, liste: liste.join(', '), tausche });
  }
  return { rows, out: liste.join(', ') };
};

export const DESK_PROGRAMS: DeskProgram[] = [
  {
    id: 'summe-ungerade',
    title: 'Summe der ungeraden Zahlen',
    level: 1,
    code: `summe ← 0
FÜR i ← 1 BIS 5
    WENN i MOD 2 = 1 DANN
        summe ← summe + i
    ENDE WENN
ENDE FÜR
AUSGABE summe`,
    hint: '`i MOD 2` ist der Rest der Division durch 2: 1 bei ungeraden, 0 bei geraden Zahlen.',
    columns: [
      { key: 'i', label: 'i', given: true },
      { key: 'bed', label: 'i MOD 2 = 1' },
      { key: 'summe', label: 'summe' },
    ],
    rows: () => sumOdd().rows,
    output: () => sumOdd().out,
  },
  {
    id: 'verzweigung',
    title: 'Zählschleife mit Verzweigung',
    level: 2,
    code: `x ← 1
FÜR i ← 1 BIS 5
    WENN i MOD 2 = 0 DANN
        x ← x * i
    SONST
        x ← x + i
    ENDE WENN
ENDE FÜR
AUSGABE x`,
    hint: 'Bei geraden i wird multipliziert, bei ungeraden addiert. Immer mit dem **aktuellen** Wert von x weiterrechnen.',
    columns: [
      { key: 'i', label: 'i', given: true },
      { key: 'bed', label: 'i MOD 2 = 0' },
      { key: 'x', label: 'x' },
    ],
    rows: () => verzweigung().rows,
    output: () => verzweigung().out,
  },
  {
    id: 'quersumme',
    title: 'Kopfgesteuerte Schleife: Quersumme',
    level: 2,
    code: `n ← 4071
q ← 0
k ← 0
SOLANGE n > 0
    z ← n MOD 10
    q ← q + z
    n ← n DIV 10
    k ← k + 1
ENDE SOLANGE
AUSGABE q, k`,
    hint: '`n MOD 10` liefert die letzte Ziffer, `n DIV 10` schneidet sie ab (ganzzahlige Division).',
    columns: [
      { key: 'k', label: 'k (nach Durchlauf)', given: true },
      { key: 'z', label: 'z' },
      { key: 'q', label: 'q' },
      { key: 'n', label: 'n' },
    ],
    rows: () => quersumme().rows,
    output: () => quersumme().out,
  },
  {
    id: 'maximum',
    title: 'Maximum und Position',
    level: 2,
    code: `zahlen ← [8, 3, 11, 11, 6]
max ← zahlen[0]
pos ← 0
FÜR i ← 1 BIS 4
    WENN zahlen[i] > max DANN
        max ← zahlen[i]
        pos ← i
    ENDE WENN
ENDE FÜR
AUSGABE max, pos`,
    hint: 'Der Index beginnt bei 0. Achte auf `>`: Bei gleichen Werten ändert sich nichts.',
    columns: [
      { key: 'i', label: 'i', given: true },
      { key: 'wert', label: 'zahlen[i]' },
      { key: 'bed', label: 'zahlen[i] > max' },
      { key: 'max', label: 'max' },
      { key: 'pos', label: 'pos' },
    ],
    rows: () => maximum().rows,
    output: () => maximum().out,
  },
  {
    id: 'bubblesort',
    title: 'Bubblesort Durchlauf für Durchlauf',
    level: 3,
    code: `liste ← [7, 4, 9, 2]
n ← 4
FÜR d ← 1 BIS n - 1
    FÜR j ← 0 BIS n - 1 - d
        WENN liste[j] > liste[j + 1] DANN
            tausche liste[j] und liste[j + 1]
        ENDE WENN
    ENDE FÜR
ENDE FÜR`,
    hint: 'Liste mit Kommas angeben, z. B. `4, 7, 9, 2`. Nach jedem Durchlauf steht das größte unsortierte Element hinten.',
    columns: [
      { key: 'd', label: 'Durchlauf d', given: true },
      { key: 'liste', label: 'Liste nach dem Durchlauf' },
      { key: 'tausche', label: 'Tausche' },
    ],
    rows: () => bubble().rows,
    output: () => bubble().out,
  },
];

const TRUE_WORDS = ['wahr', 'true', 'ja', 'w', 'j', '1'];
const FALSE_WORDS = ['falsch', 'false', 'nein', 'f', 'n', '0'];

/** Vergleicht eine Eingabe mit dem erwarteten Zellenwert (tolerant bei Schreibweisen). */
export function cellMatches(expected: Cell, input: string): boolean {
  const s = input.trim().toLowerCase();
  if (!s) return false;
  if (typeof expected === 'boolean') return expected ? TRUE_WORDS.includes(s) : FALSE_WORDS.includes(s);
  if (typeof expected === 'number') return Number(s.replace(',', '.')) === expected;
  const norm = (x: string) => x.replace(/[[\]\s]/g, '').replace(/;/g, ',').toLowerCase();
  return norm(s) === norm(String(expected));
}

export function formatCell(v: Cell): string {
  if (typeof v === 'boolean') return v ? 'wahr' : 'falsch';
  return String(v);
}
