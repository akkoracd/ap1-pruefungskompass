/** Die zwei Rechentrainer (eigenständige Seiten unter /public/trainer/app, eingebettet auf /trainer/<slug>). */
export interface TrainerDef {
  slug: 'subnetting' | 'dateneinheiten';
  title: string;
  kurz: string;
  icon: string;
  /** Datei unter /public (eigenständige Trainer-Seite) */
  file: string;
  /** localStorage-Schlüssel für die Statistik des Trainers */
  storageKey: string;
  /** Kapitel-Slugs, die auf den Trainer verweisen */
  kapitel: string[];
  /** Kategorien der Statistik (Feld im gespeicherten Objekt + Schlüssel → Anzeigename) */
  kategorien: { feld: 'byType' | 'byDiff'; namen: Record<string, string>; param: string };
  features: string[];
}

export const TRAINERS: TrainerDef[] = [
  {
    slug: 'subnetting',
    title: 'IPv4 & Subnetting',
    kurz: 'Unbegrenzt neue Aufgaben zu VLSM, IP-Analyse, Subnetzen und Maske ↔ Präfix – mit Hilfsblatt, Fehlerhinweisen und Rechenweg.',
    icon: 'split',
    file: '/trainer/app/subnetting.html',
    storageKey: 'kompass:trainer:subnetting',
    kapitel: ['subnetting-ipv4'],
    kategorien: {
      feld: 'byType',
      param: 'typ',
      namen: { vlsm: 'VLSM-Adressschema', analyse: 'IP-Analyse', flsm: 'Subnetze teilen', maske: 'Maske ↔ Präfix' },
    },
    features: ['4 Aufgabentypen in 3 Schwierigkeitsstufen', 'IP-Eingabe mit automatischem Sprung zum nächsten Oktett', 'Hilfsblatt mit Präfixtabelle und Schrittweite', 'Rechenweg und typische Fehler'],
  },
  {
    slug: 'dateneinheiten',
    title: 'Dateneinheiten umrechnen',
    kurz: 'bit und Byte, dezimal (kB, MB) und binär (KiB, MiB) – Zufallsaufgaben mit Fehleranalyse, Rechenweg und Prüfungsmodus mit IHK-Note.',
    icon: 'binary',
    file: '/trainer/app/dateneinheiten.html',
    storageKey: 'kompass:trainer:dateneinheiten',
    kapitel: ['speichereinheiten-uebertragung'],
    kategorien: { feld: 'byDiff', param: 'modus', namen: { easy: 'Einfach', medium: 'Mittel', hard: 'Schwer' } },
    features: ['exakte Bruchrechnung – keine Rundungsfehler', 'erkennt typische Fehler (× 8 vergessen, 1000 statt 1024 …)', 'Umrechnungstabelle', 'Prüfungsmodus: 10 Aufgaben mit Note'],
  },
];

export const trainerBySlug = (slug: string) => TRAINERS.find((t) => t.slug === slug);
export const trainerForLesson = (lessonId: string) => TRAINERS.find((t) => t.kapitel.includes(lessonId));

/* ------------------------------------------------------------------ Statistik */

export interface TrainerStats {
  answered: number;
  correct: number;
  best: number;
  kategorien: { key: string; name: string; a: number; c: number }[];
  exams: { date: number; pct: number; pts: number; total: number }[];
}

interface Storage {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
}

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : 0);

/** Liest die Statistik eines Trainers robust (fehlende/kaputte Daten → Nullwerte). */
export function readTrainerStats(t: TrainerDef, storage: Storage): TrainerStats {
  let raw: Record<string, unknown> = {};
  try {
    const parsed = JSON.parse(storage.getItem(t.storageKey) || 'null');
    if (parsed && typeof parsed === 'object') raw = parsed;
  } catch {
    /* kaputt → leer */
  }
  const cats = (raw[t.kategorien.feld] ?? {}) as Record<string, { a?: unknown; c?: unknown }>;
  const exams = Array.isArray(raw.exams) ? (raw.exams as Record<string, unknown>[]) : [];
  return {
    answered: num(raw.answered),
    correct: num(raw.correct),
    best: num(raw.best),
    kategorien: Object.entries(t.kategorien.namen).map(([key, name]) => ({ key, name, a: num(cats[key]?.a), c: num(cats[key]?.c) })),
    exams: exams.map((e) => ({ date: num(e.date), pct: num(e.pct), pts: num(e.pts), total: num(e.total) })),
  };
}

/** Trainer-Statistiken für den Export des Lernstands. */
export function exportTrainers(storage: Storage): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const t of TRAINERS) {
    try {
      const v = JSON.parse(storage.getItem(t.storageKey) || 'null');
      if (v && typeof v === 'object') out[t.slug] = v;
    } catch {
      /* überspringen */
    }
  }
  return out;
}

/** Spielt Trainer-Statistiken aus einem Export wieder ein. Unbekanntes wird ignoriert. */
export function importTrainers(data: unknown, storage: Storage): number {
  if (!data || typeof data !== 'object') return 0;
  let n = 0;
  for (const t of TRAINERS) {
    const v = (data as Record<string, unknown>)[t.slug];
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      storage.setItem(t.storageKey, JSON.stringify(v));
      n++;
    }
  }
  return n;
}

export function clearTrainers(storage: Storage) {
  for (const t of TRAINERS) storage.removeItem(t.storageKey);
}
