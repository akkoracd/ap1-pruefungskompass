import type { Page } from './types';
import { $, esc } from '../lib/dom';
import { store } from '../lib/store';
import { CHAPTERS, chapterBySlug, topicById, questionsOf, cardsOf } from '../content';

const TRAINER_LINK = {
  subnetting: { href: '#/trainer/subnetting', label: 'IPv4 & Subnetting-Trainer', text: 'Unendlich viele Aufgaben zu Netz-ID, Broadcast, VLSM und Subnetzen – mit Rechenweg.' },
  dateneinheiten: { href: '#/trainer/dateneinheiten', label: 'Dateneinheiten-Trainer', text: 'Zufallsaufgaben zu bit/Byte und dezimal/binär – mit Fehleranalyse und Prüfungsmodus.' },
};

const kapitel: Page = ({ view, parts }) => {
  const c = chapterBySlug(parts[1]);
  if (!c) {
    view.innerHTML = `<div class="page narrow"><h1>Kapitel nicht gefunden</h1><a class="btn primary" href="#/lernen">Zu den Lernthemen</a></div>`;
    return;
  }
  const t = topicById(c.topic);
  const i = CHAPTERS.indexOf(c);
  const prev = CHAPTERS[i - 1], next = CHAPTERS[i + 1];
  const nQ = questionsOf(c.slug).length, nC = cardsOf(c.slug).length;
  const tr = c.trainer ? TRAINER_LINK[c.trainer] : null;

  view.innerHTML = `<div class="page narrow">
    <div class="crumbs"><a href="#/lernen">Lernthemen</a> › <a href="#/lernen?thema=${t.id}">${esc(t.title)}</a></div>
    <div class="ch-head"><span class="tag"><span class="dot" style="background:${t.color}"></span>${esc(t.short)}</span><span class="tag">ca. ${c.minutes} Min.</span><span id="readTag"></span></div>
    <h1>${esc(c.title)}</h1>
    <p class="lead">${esc(c.summary)}</p>
    ${tr ? `<a class="card tool" href="${tr.href}" style="margin-bottom:8px"><span class="tool-logo" style="font-size:.8rem">${c.trainer === 'subnetting' ? 'IPv4' : '01'}</span><span><b>Interaktiv üben: ${esc(tr.label)}</b><p>${esc(tr.text)}</p></span></a>` : ''}
    <article class="chapter">${c.body}</article>
    <div class="ch-end">
      <div class="card">
        <h2>Fertig gelesen?</h2>
        <div class="actions">
          <button class="btn" id="btnRead" type="button"></button>
          ${nQ ? `<a class="btn primary" href="#/ueben?kapitel=${c.slug}">${nQ} Übungsaufgaben</a>` : ''}
          ${nC ? `<a class="btn" href="#/karten?kapitel=${c.slug}">${nC} Karteikarten</a>` : ''}
          ${tr ? `<a class="btn" href="${tr.href}">Trainer öffnen</a>` : ''}
        </div>
      </div>
      <nav class="pager" aria-label="Weitere Kapitel">
        ${prev ? `<a class="card" href="#/lernen/${prev.slug}" style="text-decoration:none;color:inherit"><small>← Vorheriges Kapitel</small><b>${esc(prev.title)}</b></a>` : '<span></span>'}
        ${next ? `<a class="card" href="#/lernen/${next.slug}" style="text-decoration:none;color:inherit;text-align:right"><small>Nächstes Kapitel →</small><b>${esc(next.title)}</b></a>` : ''}
      </nav>
    </div>
  </div>`;

  const paint = () => {
    const read = !!store.get().chapters[c.slug];
    $('#btnRead').textContent = read ? '✓ Gelesen (zurücknehmen)' : 'Als gelesen markieren';
    $('#readTag').innerHTML = read ? '<span class="tag ok">✓ gelesen</span>' : '';
  };
  $('#btnRead').addEventListener('click', () => { store.markRead(c.slug, !store.get().chapters[c.slug]); paint(); });
  paint();
};
export default kapitel;
