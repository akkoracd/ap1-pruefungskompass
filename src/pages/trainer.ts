import unitsHtml from '../trainers/units.html?trainer';
import ipv4Html from '../trainers/ipv4.html?trainer';
import { $ } from '../lib/dom';
import { store } from '../lib/store';

/** Die beiden interaktiven Trainer laufen als eigenständige Seiten in einem iframe und bleiben beim Seitenwechsel erhalten. */
export const TRAINERS = {
  subnetting: { title: 'IPv4 & Subnetting', html: ipv4Html, chapter: 'ipv4-subnetting' },
  dateneinheiten: { title: 'Dateneinheiten', html: unitsHtml, chapter: 'dateneinheiten' },
} as const;
export type TrainerKey = keyof typeof TRAINERS;

interface Frame { el: HTMLIFrameElement; ready: boolean; queue: unknown[] }
const frames: Partial<Record<TrainerKey, Frame>> = {};
const isDark = () => document.documentElement.classList.contains('dark');

function themed(id: TrainerKey): string {
  let html: string = TRAINERS[id].html;
  if (id === 'dateneinheiten' && !isDark()) html = html.replace('<html lang="de">', '<html lang="de" class="light">');
  if (id === 'subnetting' && isDark()) html = html.replace('<body>', '<body class="dark">');
  return html;
}

function ensure(id: TrainerKey): Frame {
  const existing = frames[id];
  if (existing) return existing;
  const f: Frame = { el: document.createElement('iframe'), ready: false, queue: [] };
  f.el.title = TRAINERS[id].title;
  f.el.addEventListener('load', () => {
    f.ready = true;
    post(f, { type: 'ap1-theme', dark: isDark() });
    f.queue.splice(0).forEach((m) => post(f, m));
  });
  f.el.srcdoc = themed(id);
  $('#trainerHost').appendChild(f.el);
  frames[id] = f;
  return f;
}
const post = (f: Frame, m: unknown) => f.el.contentWindow?.postMessage(m, '*');
function send(id: TrainerKey, m: unknown) {
  const f = frames[id];
  if (!f) return;
  if (f.ready) post(f, m); else f.queue.push(m);
}

export function showTrainer(id: TrainerKey, select?: string) {
  const host = $('#trainerHost');
  host.hidden = false;
  const f = ensure(id);
  (Object.keys(frames) as TrainerKey[]).forEach((k) => { frames[k]!.el.hidden = k !== id; });
  if (select) send(id, select === 'pruefung' ? { type: 'ap1-exam' } : { type: 'ap1-select', value: select });
  if (f.ready) setTimeout(() => f.el.focus(), 0);
}
export function hideTrainers() { $('#trainerHost').hidden = true; }
export function broadcastTheme(dark: boolean) {
  (Object.keys(frames) as TrainerKey[]).forEach((k) => send(k, { type: 'ap1-theme', dark }));
}
/** Nach Import/Zurücksetzen: Trainer neu laden, damit sie den neuen Stand lesen */
export function resetTrainers() {
  (Object.keys(frames) as TrainerKey[]).forEach((k) => { frames[k]!.el.remove(); delete frames[k]; });
}

/* Statistik-Meldungen der Trainer → Navigation/Startseite aktualisieren */
window.addEventListener('message', (e) => {
  const m = e.data as { type?: string } | null;
  if (m && m.type === 'ap1-stats') store.update(() => { /* Trainer haben selbst gespeichert – nur neu zeichnen */ });
});
