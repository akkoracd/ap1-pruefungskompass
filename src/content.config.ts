import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * Lernkapitel. Jedes Kapitel ist eine MDX-Datei in src/content/lessons.
 * Der Dateiname (ohne Endung) ist zugleich die URL: /lernen/<dateiname>.
 */
const lessons = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/lessons' }),
  schema: z.object({
    title: z.string(),
    /** Meta-Description für Suchmaschinen, max. ca. 160 Zeichen. */
    description: z.string().max(170),
    area: z.string(),
    /** Themen-IDs aus src/data/topics.json, die dieses Kapitel abdeckt. */
    topics: z.array(z.string()).min(1),
    level: z.enum(['einstieg', 'mittel', 'fortgeschritten']).default('mittel'),
    /** entwurf = noch nicht fachlich gegengeprüft; geprueft = Inhalte gegen Quellen geprüft */
    status: z.enum(['entwurf', 'geprueft']).default('entwurf'),
    updated: z.coerce.date(),
    order: z.number().default(100),
    sources: z.array(z.object({ title: z.string(), url: z.string().url().optional() })).default([]),
  }),
});

export const collections = { lessons };
