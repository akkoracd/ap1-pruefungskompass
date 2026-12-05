/** Rendert die Markdown-Felder der Aufgaben-JSONs beim Build zu HTML. */
import { marked } from 'marked';

marked.setOptions({ gfm: true, breaks: false });

export function md(text: string | undefined | null): string {
  if (!text) return '';
  return marked.parse(text, { async: false }) as string;
}

export function mdInline(text: string | undefined | null): string {
  if (!text) return '';
  return marked.parseInline(text, { async: false }) as string;
}
