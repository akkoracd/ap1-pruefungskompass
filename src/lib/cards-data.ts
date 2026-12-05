/**
 * Karteikarten laden (nur beim Build bzw. in Tests verwenden, nicht im Browser-Code):
 *  - eigene Karten aus src/data/flashcards/*.json
 *  - zusätzlich je Glossarbegriff eine Karte, zugeordnet über das erste Kapitel mit passendem Thema
 */
import { glossary } from './data';
import { FlashcardFileSchema } from './schemas';
import type { Flashcard } from './flashcards';

const cardFiles = import.meta.glob('../data/flashcards/*.json', { eager: true, import: 'default' });
const lessonFiles = import.meta.glob('../content/lessons/*.mdx', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>;

/** Kapitel-Slug → Themen (aus dem Frontmatter) */
export const lessonTopics: Record<string, string[]> = Object.fromEntries(
  Object.entries(lessonFiles).map(([file, raw]) => {
    const slug = file.split('/').pop()!.replace(/\.mdx$/, '');
    const m = raw.match(/^topics:\s*\[(.*?)\]/m);
    return [slug, m ? m[1].split(',').map((x) => x.trim()) : []];
  }),
);
export const lessonSlugs = Object.keys(lessonTopics).sort();

const own: Flashcard[] = Object.entries(cardFiles).flatMap(([file, content]) => {
  const r = FlashcardFileSchema.safeParse(content);
  if (!r.success) throw new Error(`Karteikarten in ${file} ungültig: ${r.error.message}`);
  return r.data.map((c) => ({ ...c, quelle: 'karte' as const }));
});

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const fromGlossary: Flashcard[] = glossary.flatMap((g) => {
  const lesson = lessonSlugs.find((l) => g.topics.some((t) => lessonTopics[l].includes(t)));
  if (!lesson) return [];
  return [{ id: `g-${slugify(g.term)}`, lesson, front: `Was bedeutet „${g.term}“?`, back: g.definition, quelle: 'glossar' as const }];
});

export const flashcards: Flashcard[] = [...own, ...fromGlossary];

export function validateFlashcards(): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const c of flashcards) {
    if (ids.has(c.id)) errors.push(`Doppelte Karten-ID: ${c.id}`);
    ids.add(c.id);
    if (!lessonTopics[c.lesson]) errors.push(`Karte ${c.id}: unbekanntes Kapitel ${c.lesson}`);
  }
  return errors;
}
const errs = validateFlashcards();
if (errs.length) throw new Error('Karteikarten-Fehler:\n- ' + errs.join('\n- '));
