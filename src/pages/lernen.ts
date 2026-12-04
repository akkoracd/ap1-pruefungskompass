import type { Page } from './types';
import { $, $$, esc, pct, pctText } from '../lib/dom';
import { store } from '../lib/store';
import { CHAPTERS, TOPICS, topicById, questionsOf } from '../content';
import type { TopicId } from '../content/types';

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const strip = (html: string) => html.replace(/<[^>]+>/g, ' ');

const lernen: Page = ({ view, query }) => {
  const p = store.get();
  let topic = (query.get('thema') as TopicId | null) ?? '';
  if (topic && !TOPICS.some((t) => t.id === topic)) topic = '';

  view.innerHTML = `<div class="page">
    <h1>Lernthemen</h1>
    <p class="lead">${CHAPTERS.length} Kapitel zu den wichtigsten AP1-Bereichen – mit Merksätzen, Rechenbeispielen und typischen Prüfungsfehlern.</p>
    <div class="filters">
      <div class="seg" id="topicSeg" role="group" aria-label="Themenbereich">
        <button data-t="" class="${topic ? '' : 'active'}">Alle</button>
        ${TOPICS.map((t) => `<button data-t="${t.id}" class="${topic === t.id ? 'active' : ''}">${esc(t.short)}</button>`).join('')}
      </div>
      <input class="input" id="search" type="search" placeholder="Suchen, z. B. RAID, Port, Skonto …" aria-label="Lernthemen durchsuchen">
    </div>
    <div id="list"></div>
  </div>`;

  const index = CHAPTERS.map((c) => ({ c, text: norm(`${c.title} ${c.summary} ${strip(c.body)}`) }));

  function card(slug: string) {
    const c = CHAPTERS.find((x) => x.slug === slug)!;
    const t = topicById(c.topic);
    const read = !!p.chapters[c.slug];
    const qs = questionsOf(c.slug);
    let a = 0, ok = 0;
    qs.forEach((q) => { const s = p.questions[q.id]; if (s) { a += s.a; ok += s.c; } });
    const r = pct(ok, a);
    return `<a class="card ch-card" href="#/lernen/${c.slug}">
      <div class="ch-meta"><span class="tag"><span class="dot" style="background:${t.color}"></span>${esc(t.short)}</span><span class="tag">${c.minutes} Min.</span>${c.trainer ? '<span class="tag">+ Trainer</span>' : ''}${read ? '<span class="tag ok">✓ gelesen</span>' : ''}</div>
      <h3>${esc(c.title)}</h3><p>${esc(c.summary)}</p>
      <span class="small dim">${qs.length} Aufgaben${r !== null ? ` · ${pctText(r)} richtig` : ''}</span></a>`;
  }

  function render() {
    const q = norm(($('#search') as HTMLInputElement).value.trim());
    const hits = index.filter((x) => (!topic || x.c.topic === topic) && (!q || q.split(/\s+/).every((w) => x.text.includes(w))));
    if (!hits.length) { $('#list').innerHTML = '<p class="empty">Keine Kapitel gefunden. Versuch einen anderen Suchbegriff.</p>'; return; }
    const groups = TOPICS.filter((t) => hits.some((h) => h.c.topic === t.id));
    $('#list').innerHTML = groups.map((t) => `<section class="topic-section"><h2><span class="topic-icon" style="background:${t.color};width:32px;height:32px;font-size:.72rem">${esc(t.icon)}</span>${esc(t.title)}</h2>
      <div class="grid g3">${hits.filter((h) => h.c.topic === t.id).map((h) => card(h.c.slug)).join('')}</div></section>`).join('');
  }

  $$('#topicSeg button').forEach((b) => b.addEventListener('click', () => {
    topic = (b.dataset.t as TopicId) || '';
    $$('#topicSeg button').forEach((x) => x.classList.toggle('active', x === b));
    history.replaceState(null, '', topic ? `#/lernen?thema=${topic}` : '#/lernen');
    render();
  }));
  $('#search').addEventListener('input', render);
  render();
};
export default lernen;
