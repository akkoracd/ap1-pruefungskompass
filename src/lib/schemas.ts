/**
 * Zentrale Datenschemas (Zod). Werden genutzt von:
 *  - src/lib/data.ts (Laden + Validieren beim Build)
 *  - scripts/validate-data.mjs (über die Tests)
 *  - tests/*.test.ts
 */
import { z } from 'zod';

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'nur Kleinbuchstaben, Ziffern und Bindestriche');

/* --------------------------------- Aufgaben -------------------------------- */

const TaskBase = z.object({
  id: slug,
  title: z.string().min(3),
  topics: z.array(slug).min(1),
  points: z.number().positive(),
  difficulty: z.number().int().min(1).max(3),
  /** Herkunft: aktuell ausschließlich selbst erstellte Aufgaben. */
  origin: z.literal('eigen'),
  /** Kurze Ausgangssituation (Markdown). */
  scenario: z.string().optional(),
  /** Aufgabenstellung (Markdown). */
  prompt: z.string().min(5),
  /** Ausführliche Musterlösung mit Rechenweg (Markdown). */
  explanation: z.string().min(10),
  /** Operator laut IHK-Sprachgebrauch, z. B. nennen, erläutern, berechnen. */
  operator: z.string().optional(),
});

const Option = z.object({ id: z.string(), text: z.string() });

export const TaskFieldSchema = z.object({
  id: z.string(),
  label: z.string(),
  kind: z.enum(['text', 'number', 'ip', 'ipv6']).default('text'),
  answer: z.union([z.string(), z.number(), z.array(z.union([z.string(), z.number()]))]),
  tolerance: z.number().nonnegative().optional(),
  unit: z.string().optional(),
  points: z.number().positive().optional(),
  placeholder: z.string().optional(),
});

export const TaskSchema = z.discriminatedUnion('type', [
  TaskBase.extend({
    type: z.literal('single'),
    options: z.array(Option).min(2),
    correct: z.string(),
  }),
  TaskBase.extend({
    type: z.literal('multi'),
    options: z.array(Option).min(3),
    correct: z.array(z.string()).min(1),
  }),
  TaskBase.extend({
    type: z.literal('fields'),
    fields: z.array(TaskFieldSchema).min(1),
  }),
  TaskBase.extend({
    type: z.literal('match'),
    pairs: z.array(z.object({ left: z.string(), right: z.string() })).min(2),
  }),
  TaskBase.extend({
    type: z.literal('text'),
    modelAnswer: z.string().min(10),
    /** Erwartete Inhalte in Stichpunkten (seit v0.3). */
    expected: z.array(z.string()).min(1),
    /** Typische Fehler bei dieser Aufgabe (seit v0.3). */
    typicalErrors: z.array(z.string()).min(1),
    /**
     * Bewertungskriterien mit Punkten. `keywords` sind Wortstämme für einen rein
     * orientierenden Hinweis (Begriff im Text gefunden?) – nie für die Note.
     */
    criteria: z
      .array(z.object({ text: z.string(), points: z.number().positive(), keywords: z.array(z.string().min(2)).min(1) }))
      .min(1),
  }),
]);

export type Task = z.infer<typeof TaskSchema>;
export type TaskField = z.infer<typeof TaskFieldSchema>;

/* ----------------------------- Simulationen -------------------------------- */

export const SimulationSchema = z.object({
  id: slug,
  track: z.string(),
  title: z.string(),
  description: z.string(),
  durationMinutes: z.number().int().positive(),
  /** Fiktives Unternehmen / Ausgangssituation (Markdown). */
  situation: z.string(),
  sections: z
    .array(
      z.object({
        title: z.string(),
        intro: z.string().optional(),
        tasks: z.array(slug).min(1),
      }),
    )
    .min(1),
});
export type Simulation = z.infer<typeof SimulationSchema>;

/* ------------------------- Originalprüfungen (Metadaten) ------------------- */

export const ExamMetaSchema = z.object({
  id: slug,
  track: z.string(),
  sessionId: z.string(),
  region: z.enum(['bund', 'bw']).default('bund'),
  quelle: z.object({ art: z.literal('original'), bezug: z.string(), rechte: z.string() }),
  aufgaben: z
    .array(
      z.object({
        nr: z.string(),
        punkte: z.number().nonnegative(),
        themen: z.array(slug).min(1),
        typ: z.string().optional(),
      }),
    )
    .min(1),
});
export type ExamMeta = z.infer<typeof ExamMetaSchema>;

/* ------------------------------ Themenkatalog ------------------------------ */

export const TopicCatalogSchema = z.object({
  katalog: z.record(z.string()),
  areas: z.array(
    z.object({ id: slug, title: z.string(), navTitle: z.string(), description: z.string(), icon: z.string() }),
  ),
  topics: z.array(
    z.object({
      id: slug,
      title: z.string(),
      area: slug,
      tracks: z.array(z.string()),
      katalog: z.string().nullable(),
      relevance: z.enum(['kern', 'ergaenzend', 'wiso']),
      summary: z.string(),
    }),
  ),
});
export type TopicCatalog = z.infer<typeof TopicCatalogSchema>;
export type Topic = TopicCatalog['topics'][number];
export type Area = TopicCatalog['areas'][number];

/* ------------------------------- Nachschlagen ------------------------------ */

export const GlossarySchema = z.array(
  z.object({ term: z.string(), definition: z.string(), topics: z.array(slug).default([]) }),
);
export const AbbreviationSchema = z.array(
  z.object({ abbr: z.string(), long: z.string(), de: z.string().optional(), topic: slug.optional() }),
);
export const FormulaSchema = z.array(
  z.object({
    id: slug,
    group: z.string(),
    title: z.string(),
    formula: z.string(),
    variables: z.array(z.object({ symbol: z.string(), meaning: z.string() })),
    example: z.string(),
    topic: slug.optional(),
  }),
);

/* ----------------------- Externe Prüfungsauswertung (v0.3) ----------------- */

/**
 * Zahlen einer externen, nicht-amtlichen Auswertung vergangener AP1-Prüfungen.
 * Die Zahlen werden unverändert übernommen; `topics` ist eine eigene Zuordnung
 * zu den Themen-IDs dieser Plattform (leer = keine passende Zuordnung).
 */
const ExternalCount = z.object({
  name: z.string(),
  pruefungen: z.number().int().nonnegative(),
  punkte: z.number().nonnegative(),
  topics: z.array(slug),
});
export const ExternalStatsSchema = z.object({
  quelle: z.object({
    titel: z.string(),
    herausgeber: z.string(),
    url: z.string().url(),
    stand: z.string(),
    abgerufen: z.string(),
    art: z.literal('extern'),
    methodik: z.string(),
    einschraenkungen: z.array(z.string()).min(1),
  }),
  katalogQuelle: z.object({ titel: z.string(), herausgeber: z.string(), url: z.string().url(), stand: z.string(), hinweis: z.string() }),
  pruefungen: z.array(z.object({ id: slug, label: z.string(), datum: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) })).min(1),
  cluster: z.array(ExternalCount).min(1),
  themen: z.array(ExternalCount).min(1),
});
export type ExternalStats = z.infer<typeof ExternalStatsSchema>;
export type ExternalCountRow = z.infer<typeof ExternalCount>;

/* ------------------------------ Karteikarten (v0.3) ------------------------ */

export const FlashcardFileSchema = z.array(
  z.object({
    id: z.string().regex(/^k-[a-z0-9-]+$/, 'Karten-IDs beginnen mit „k-“'),
    /** Slug des Lernkapitels, zu dem die Karte gehört */
    lesson: slug,
    front: z.string().min(10),
    back: z.string().min(30),
  }),
);
