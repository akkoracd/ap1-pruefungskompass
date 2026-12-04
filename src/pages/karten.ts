import type { Page } from './types';
import { $, esc, shuffle } from '../lib/dom';
import { store } from '../lib/store';
import { CARDS, TOPICS, chapterBySlug, topicById } from '../content';
import type { Card, TopicId } from '../content/types';
import { isDue, review } from '../lib/leitner';

const NEW_PER_SESSION = 20;

/** Bereits gelernte Karten, die heute fällig sind */
export function dueCount(now = Date.now()) {
  const p = store.get();
  return CARDS.filter((c) => p.cards[c.id] && isDue(p.cards[c.id], now)).length;
}

export function sessionCards(filter: (c: Card) => boolean, now = Date.now()): Card[] {
  const p = store.get();
  const pool = CARDS.filter(filter);
  const due = pool.filter((c) => p.cards[c.id] && isDue(p.cards[c.id], now)).sort((a, b) => p.cards[a.id].box - p.cards[b.id].box);
  const fresh = pool.filter((c) => !p.cards[c.id]).slice(0, NEW_PER_SESSION);
  return [...due, ...shuffle(fresh)];
}

const karten: Page = ({ view, query }) => {
  const kapitel = query.get('kapitel') || '';
  const ch = kapitel ? chapterBySlug(kapitel) : undefined;
  let queue: Card[] = [];
  let i = 0, flipped = false, known = 0;

  function overview() {
    const p = store.get(), now = Date.now();
    const boxes = [1, 2, 3, 4, 5].map((b) => CARDS.filter((c) => p.cards[c.id]?.box === b).length);
    const fresh = CARDS.filter((c) => !p.cards[c.id]).length;
    const deck = (label: string, sub: string, f: (c: Card) => boolean, href: string) => {
      const pool = CARDS.filter(f);
      const due = pool.filter((c) => p.cards[c.id] && isDue(p.cards[c.id], now)).length;
      const nw = pool.filter((c) => !p.cards[c.id]).length;
      const todo = due + Math.min(nw, NEW_PER_SESSION);
      return `<div class="deck"><span><b>${esc(label)}</b><br><span class="small dim">${esc(sub)} · ${due} fällig · ${nw} neu</span></span>
        <span class="small mono">${pool.length} Karten</span>
        ${todo ? `<a class="btn sm${due ? ' primary' : ''}" href="${href}">Lernen</a>` : '<span class="tag ok">✓ erledigt</span>'}</div>`;
    };
    view.innerHTML = `<div class="page narrow">
      <h1>Karteikarten</h1>
      <p class="lead">${CARDS.length} Karten nach dem Leitner-System: Was du weißt, wandert ein Fach weiter und kommt später wieder. Was du nicht weißt, kommt zurück in Fach 1.</p>
      <div class="card mb">
        <h2>Deine Lernkartei</h2>
        <div class="boxes">${boxes.map((n, b) => `<div><b>${n}</b>Fach ${b + 1}<br><span class="dim">${['täglich', 'nach 1 Tag', 'nach 3 Tagen', 'nach 7 Tagen', 'nach 14 Tagen'][b]}</span></div>`).join('')}</div>
        <p class="small muted" style="margin:0 0 12px">${fresh} Karten noch nie gelernt · pro Runde kommen bis zu ${NEW_PER_SESSION} neue dazu.</p>
        <div class="actions"><a class="btn primary" href="#/karten?kapitel=alle">Alle fälligen lernen</a></div>
      </div>
      <div class="card"><h2>Nach Themenbereich</h2><div class="deck-list">
        ${TOPICS.map((t) => deck(t.title, 'Bereich', (c) => chapterBySlug(c.chapter)!.topic === t.id, `#/karten?thema=${t.id}`)).join('')}
      </div></div>
    </div>`;
  }

  function start(filter: (c: Card) => boolean) {
    queue = sessionCards(filter);
    i = 0; known = 0;
    if (!queue.length) {
      view.innerHTML = `<div class="page narrow"><h1>Alles erledigt 🎉</h1><p class="lead">Für heute ist in diesem Stapel nichts fällig. Morgen geht es weiter.</p><a class="btn primary" href="#/karten">Zur Übersicht</a></div>`;
      return;
    }
    show();
  }

  function show() {
    const c = queue[i];
    flipped = false;
    const chap = chapterBySlug(c.chapter)!, t = topicById(chap.topic);
    const box = store.get().cards[c.id]?.box;
    view.innerHTML = `<div class="page narrow">
      <div class="crumbs"><a href="#/karten">Karteikarten</a> › ${esc(ch ? ch.title : 'Lernrunde')}</div>
      <div class="progress" aria-hidden="true"><i style="width:${(i / queue.length) * 100}%"></i></div>
      <div class="q-head"><span class="tag"><span class="dot" style="background:${t.color}"></span>${esc(chap.title)}</span><span class="small dim">Karte ${i + 1} von ${queue.length} · ${box ? `Fach ${box}` : 'neu'}</span></div>
      <div class="card flash" id="flash">
        <div class="front">${esc(c.front)}</div>
        <div class="back" id="back" hidden>${c.back}</div>
        <div class="actions" id="act"><button class="btn primary" id="btnFlip">Umdrehen</button></div>
      </div>
      <p class="small dim" style="text-align:center">Leertaste = umdrehen · 1 = gewusst · 2 = nicht gewusst</p>
    </div>`;
    $('#btnFlip').addEventListener('click', flip);
    $('#btnFlip').focus();
  }

  function flip() {
    if (flipped) return;
    flipped = true;
    $('#back').hidden = false;
    $('#act').innerHTML = '<button class="btn primary" id="btnYes">✓ Gewusst</button><button class="btn" id="btnNo">✗ Nicht gewusst</button>';
    $('#btnYes').addEventListener('click', () => answer(true));
    $('#btnNo').addEventListener('click', () => answer(false));
    $('#btnYes').focus();
  }

  function answer(ok: boolean) {
    const c = queue[i];
    store.update((p) => { p.cards[c.id] = review(p.cards[c.id], ok, Date.now()); });
    if (ok) known++;
    i++;
    if (i < queue.length) show(); else done();
  }

  function done() {
    view.innerHTML = `<div class="page narrow"><h1>Runde geschafft</h1>
      <div class="card mb"><p style="margin:0">Du hast <b>${known} von ${queue.length}</b> Karten gewusst. Gewusste Karten kommen später wieder, die anderen bleiben in Fach 1.</p></div>
      <div class="actions"><a class="btn primary" href="#/karten">Zur Übersicht</a><a class="btn" href="#/ueben">Übungsaufgaben</a></div></div>`;
  }

  const onKey = (e: KeyboardEvent) => {
    if (!queue.length || !document.getElementById('flash')) return;
    if (e.key === ' ' && !flipped) { e.preventDefault(); flip(); }
    else if (flipped && e.key === '1') answer(true);
    else if (flipped && e.key === '2') answer(false);
  };
  document.addEventListener('keydown', onKey);

  const thema = query.get('thema') as TopicId | null;
  if (ch) start((c) => c.chapter === ch.slug);
  else if (kapitel === 'alle') start(() => true);
  else if (thema && TOPICS.some((t) => t.id === thema)) start((c) => chapterBySlug(c.chapter)!.topic === thema);
  else overview();
  return () => document.removeEventListener('keydown', onKey);
};
export default karten;
