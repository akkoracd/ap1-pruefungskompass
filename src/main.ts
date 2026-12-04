import './styles.css';
import { $, $$, esc } from './lib/dom';
import { store } from './lib/store';
import { CHAPTERS } from './content';
import { dueCount } from './pages/karten';
import { showTrainer, hideTrainers, broadcastTheme, TRAINERS } from './pages/trainer';
import type { Page } from './pages/types';
import home from './pages/home';
import lernen from './pages/lernen';
import kapitel from './pages/kapitel';
import ueben from './pages/ueben';
import karten from './pages/karten';
import pruefung from './pages/pruefung';
import fortschritt from './pages/fortschritt';

const NAV = [
  { href: '#/', icon: '⌂', label: 'Startseite', match: '' },
  { label: 'Lernen' },
  { href: '#/lernen', icon: 'LT', label: 'Lernthemen', match: 'lernen', chip: 'read' },
  { href: '#/ueben', icon: '?', label: 'Übungsaufgaben', match: 'ueben' },
  { href: '#/karten', icon: 'KK', label: 'Karteikarten', match: 'karten', chip: 'due' },
  { href: '#/pruefung', icon: '✓', label: 'Prüfungssimulation', match: 'pruefung' },
  { label: 'Trainer' },
  { href: '#/trainer/subnetting', icon: 'IP', label: 'IPv4 & Subnetting', match: 'trainer/subnetting' },
  { href: '#/trainer/dateneinheiten', icon: '01', label: 'Dateneinheiten', match: 'trainer/dateneinheiten' },
  { label: 'Mein Stand' },
  { href: '#/fortschritt', icon: '%', label: 'Fortschritt & Sicherung', match: 'fortschritt' },
] as const;

function renderNav(active: string) {
  const p = store.get();
  const read = CHAPTERS.filter((c) => p.chapters[c.slug]).length;
  const due = dueCount();
  $('#nav').innerHTML = NAV.map((n) => {
    if (!('href' in n)) return `<div class="nav-label">${n.label}</div>`;
    const on = active === n.match || (n.match && active.startsWith(n.match + '/') && n.match === 'lernen');
    let chip = '';
    if ('chip' in n && n.chip === 'read') chip = `<span class="chip">${read}/${CHAPTERS.length}</span>`;
    if ('chip' in n && n.chip === 'due' && due > 0) chip = `<span class="chip hot" title="heute fällig">${due}</span>`;
    return `<a class="nav-item${on ? ' active' : ''}" href="${n.href}"${on ? ' aria-current="page"' : ''}><span class="ni">${esc(n.icon)}</span><span class="lbl">${esc(n.label)}</span>${chip}</a>`;
  }).join('');
}

/* ---------- Router ---------- */
interface Route { path: string; parts: string[]; query: URLSearchParams }
function parse(): Route {
  const raw = location.hash.replace(/^#\/?/, '');
  const [path, qs] = raw.split('?');
  const clean = decodeURIComponent(path || '').replace(/\/+$/, '');
  return { path: clean, parts: clean ? clean.split('/') : [], query: new URLSearchParams(qs || '') };
}

const PAGES: Record<string, Page> = { '': home, lernen, ueben, karten, pruefung, fortschritt };
let cleanup: void | (() => void);

function notFound(view: HTMLElement) {
  view.innerHTML = `<div class="page narrow"><h1>Seite nicht gefunden</h1><p class="lead">Diese Adresse gibt es nicht.</p><a class="btn primary" href="#/">Zur Startseite</a></div>`;
}

function route() {
  if (typeof cleanup === 'function') cleanup();
  cleanup = undefined;
  document.body.classList.remove('menu-open');
  $('#btnMenu').setAttribute('aria-expanded', 'false');
  const r = parse();
  const view = $('#view');
  const main = $('#main');

  if (r.parts[0] === 'trainer') {
    const id = r.parts[1];
    renderNav(r.path);
    if (id && id in TRAINERS) {
      view.hidden = true;
      view.innerHTML = '';
      showTrainer(id as keyof typeof TRAINERS, r.query.get('auswahl') || undefined);
      document.title = `${TRAINERS[id as keyof typeof TRAINERS].title} · AP1 Prüfungskompass`;
      return;
    }
  }
  hideTrainers();
  view.hidden = false;
  main.scrollTop = 0;

  let page: Page | undefined;
  const ctx = { view, parts: r.parts, query: r.query };
  if (r.parts[0] === 'lernen' && r.parts[1]) page = kapitel;
  else page = PAGES[r.parts[0] ?? ''];
  renderNav(r.parts[0] === 'lernen' ? 'lernen' : r.path);
  if (!page || (r.parts.length > 1 && r.parts[0] !== 'lernen')) { notFound(view); document.title = 'Nicht gefunden · AP1 Prüfungskompass'; return; }
  cleanup = page(ctx);
  const h1 = view.querySelector('h1');
  document.title = (h1 && r.path ? `${h1.textContent} · ` : '') + 'AP1 Prüfungskompass – Fachinformatiker Systemintegration';
  main.focus({ preventScroll: true });
}

/* ---------- Design ---------- */
const isDark = () => document.documentElement.classList.contains('dark');
function paintTheme() {
  $('#themeIcon').textContent = isDark() ? '☀' : '☾';
  $('#themeLbl').textContent = isDark() ? 'Helles Design' : 'Dunkles Design';
}
$('#btnTheme').addEventListener('click', () => {
  const dark = !isDark();
  document.documentElement.classList.toggle('dark', dark);
  store.update((p) => { p.settings.theme = dark ? 'dark' : 'light'; });
  paintTheme();
  broadcastTheme(dark);
});

/* ---------- Mobil-Menü ---------- */
const toggleMenu = (open: boolean) => {
  document.body.classList.toggle('menu-open', open);
  $('#btnMenu').setAttribute('aria-expanded', String(open));
};
$('#btnMenu').addEventListener('click', () => toggleMenu(!document.body.classList.contains('menu-open')));
$('#scrim').addEventListener('click', () => toggleMenu(false));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') toggleMenu(false); });

/* Navigation aktualisieren, wenn sich der Lernstand ändert (z. B. Kapitel gelesen) */
store.subscribe(() => renderNav(parse().parts[0] === 'lernen' ? 'lernen' : parse().path));
window.addEventListener('hashchange', route);
$$('a.brand').forEach((a) => a.addEventListener('click', () => toggleMenu(false)));

paintTheme();
route();
