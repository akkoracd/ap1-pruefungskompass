export const $ = <T extends HTMLElement = HTMLElement>(sel: string, root: ParentNode = document) =>
  root.querySelector(sel) as T;
export const $$ = <T extends HTMLElement = HTMLElement>(sel: string, root: ParentNode = document) =>
  [...root.querySelectorAll(sel)] as T[];

export const esc = (s: unknown) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export const pct = (c: number, a: number): number | null => (a > 0 ? Math.round((c / a) * 100) : null);
export const pctText = (v: number | null) => (v === null ? '–' : `${v} %`);
export const de = (n: number) => n.toLocaleString('de-DE');

/** Ampelfarbe für Prozentwerte (IHK: ab 81 % „gut“, ab 50 % bestanden) */
export const rateColor = (v: number | null) =>
  v === null ? 'var(--line2)' : v >= 81 ? 'var(--okbar)' : v >= 50 ? 'var(--warnbar)' : 'var(--errbar)';

/** Balken: kind 'rate' = Ampelfarbe (Trefferquote), 'progress' = neutraler Fortschritt */
export function bar(v: number | null, label = '', kind: 'rate' | 'progress' = 'rate') {
  const w = v === null ? 0 : kind === 'rate' ? Math.max(v, 3) : v;
  const bg = kind === 'progress' ? 'linear-gradient(90deg,#6366f1,#0ea5e9)' : rateColor(v);
  return `<span class="bar" role="img" aria-label="${esc(label || pctText(v))}"><i style="width:${w}%;background:${bg}"></i></span>`;
}

/** Zweimal klicken zum Bestätigen (für Zurücksetzen/Abgeben) */
export function confirmClick(btn: HTMLButtonElement, confirmLabel: string, action: () => void) {
  const label = btn.innerHTML;
  let armed: number | null = null;
  btn.addEventListener('click', () => {
    if (armed !== null) {
      clearTimeout(armed);
      armed = null;
      btn.innerHTML = label;
      btn.classList.remove('danger');
      action();
      return;
    }
    btn.textContent = confirmLabel;
    btn.classList.add('danger');
    armed = window.setTimeout(() => {
      armed = null;
      btn.innerHTML = label;
      btn.classList.remove('danger');
    }, 3500);
  });
}

export function shuffle<T>(arr: T[], rnd: () => number = Math.random): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
