/**
 * Volltextsuche ohne externe Abhängigkeit.
 * Der Index wird beim Build als /suchindex.json erzeugt (src/pages/suchindex.json.ts)
 * und im Browser erst beim Suchen geladen.
 */

export type SearchType = 'kapitel' | 'thema' | 'aufgabe' | 'glossar' | 'abkuerzung' | 'formel' | 'port' | 'seite';

export interface SearchDoc {
  type: SearchType;
  title: string;
  url: string;
  /** Zusatz unter dem Titel, z. B. Bereich oder Langform */
  meta?: string;
  /** Durchsuchbarer Fließtext (bereits bereinigt) */
  text: string;
  /** Besonders gewichtete Begriffe (Abkürzungen, Synonyme, Portnummern) */
  keywords?: string;
}

export interface SearchHit {
  doc: SearchDoc;
  score: number;
  snippet: string;
}

/** Kleinschreibung, Umlaute vereinheitlichen, Akzente entfernen. */
export function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '');
}

export function tokenize(q: string): string[] {
  return normalize(q)
    .split(/[^a-z0-9./:+-]+/)
    .map((t) => t.replace(/^[.:+-]+|[.:+-]+$/g, ''))
    .filter((t) => t.length >= 2 || /^\d$/.test(t));
}

/** Entfernt MDX-Importe, Komponenten, SVG, Code-Zäune und Markdown-Zeichen. */
export function mdxToPlainText(mdx: string): string {
  return mdx
    .replace(/^import .*$/gm, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/g, ' ')
    .replace(/<style>[\s\S]*?<\/style>/g, ' ')
    .replace(/<\/?[A-Za-z][^>]*>/g, ' ')
    .replace(/\{[^}]*\}/g, ' ')
    .replace(/```[a-z]*\n?/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_`>|]/g, ' ')
    .replace(/^-{3,}$/gm, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const TYPE_BOOST: Record<SearchType, number> = {
  kapitel: 6,
  seite: 4,
  thema: 3,
  glossar: 3,
  abkuerzung: 3,
  formel: 2,
  port: 2,
  aufgabe: 1,
};

function countOccurrences(hay: string, needle: string, cap = 10): number {
  let n = 0;
  let i = hay.indexOf(needle);
  while (i !== -1 && n < cap) {
    n++;
    i = hay.indexOf(needle, i + needle.length);
  }
  return n;
}

export function makeSnippet(text: string, tokens: string[], radius = 90): string {
  const norm = normalize(text);
  let pos = -1;
  for (const t of tokens) {
    pos = norm.indexOf(t);
    if (pos !== -1) break;
  }
  if (pos === -1) return text.slice(0, radius * 2) + (text.length > radius * 2 ? ' …' : '');
  // Umlautersetzung verschiebt Positionen leicht – für einen Ausschnitt ausreichend genau
  const start = Math.max(0, pos - radius);
  const end = Math.min(text.length, pos + radius);
  return (start > 0 ? '… ' : '') + text.slice(start, end).trim() + (end < text.length ? ' …' : '');
}

/**
 * Bewertet Dokumente. Jedes Suchwort muss vorkommen (UND-Verknüpfung, Präfixtreffer zählen).
 * Gewichtung: exakter Titel > Titelbeginn > Titel enthält > Schlüsselwort > Fließtext.
 */
export function search(docs: SearchDoc[], query: string, opts: { types?: SearchType[]; limit?: number } = {}): SearchHit[] {
  const tokens = tokenize(query);
  if (!tokens.length) return [];
  const nq = normalize(query.trim());
  const hits: SearchHit[] = [];
  for (const doc of docs) {
    if (opts.types && opts.types.length && !opts.types.includes(doc.type)) continue;
    const title = normalize(doc.title);
    const kw = normalize(doc.keywords ?? '');
    const text = normalize(doc.text);
    let score = 0;
    let all = true;
    for (const t of tokens) {
      const inTitle = title.includes(t);
      const inKw = kw.split(/[\s,;]+/).some((k) => k === t || (t.length >= 3 && k.startsWith(t)));
      const inText = countOccurrences(text, t);
      if (!inTitle && !inKw && !inText) {
        all = false;
        break;
      }
      if (inTitle) score += title.split(/[^a-z0-9]+/).includes(t) ? 12 : 8;
      if (inKw) score += 10;
      score += Math.min(inText, 6);
    }
    if (!all) continue;
    if (title === nq) score += 40;
    else if (title.startsWith(nq)) score += 15;
    score += TYPE_BOOST[doc.type];
    hits.push({ doc, score, snippet: makeSnippet(doc.text, tokens) });
  }
  hits.sort((a, b) => b.score - a.score || a.doc.title.localeCompare(b.doc.title, 'de'));
  // Gleiche Ziel-URL nur einmal anzeigen (z. B. Thema, das auf dasselbe Kapitel verweist) – der beste Treffer bleibt
  const seen = new Set<string>();
  const unique = hits.filter((h) => !seen.has(h.doc.url) && seen.add(h.doc.url));
  return unique.slice(0, opts.limit ?? 50);
}
