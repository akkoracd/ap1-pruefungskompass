export interface Ctx {
  view: HTMLElement;
  parts: string[];
  query: URLSearchParams;
}
/** Eine Seite rendert in ctx.view und gibt optional eine Aufräumfunktion zurück. */
export type Page = (ctx: Ctx) => void | (() => void);
