import type { Page } from './types';
import { $, $$, esc, shuffle, pct } from '../lib/dom';
import { store } from '../lib/store';
import { QUESTIONS, TOPICS, CHAPTERS, chapterBySlug, topicById } from '../content';
import type { Question, TopicId } from '../content/types';
import { isCorrect, correctText } from '../lib/grading';
import { questionBody, feedbackHTML, wireQuestion, optionFromKey } from '../lib/question-ui';

type Mode = 'alle' | 'schwach';

export function selectQuestions(opts: { kapitel?: string; thema?: TopicId | ''; modus: Mode; n: number }, progress = store.get(), rnd = Math.random): Question[] {
  let pool = QUESTIONS.filter((q) => (!opts.kapitel || q.chapter === opts.kapitel) && (!opts.thema || chapterBySlug(q.chapter)!.topic === opts.thema));
  if (opts.modus === 'schwach') {
    const weak = pool.filter((q) => !progress.questions[q.id] || !progress.questions[q.id].lastOk);
    if (weak.length) pool = weak;
  }
  return shuffle(pool, rnd).slice(0, opts.n);
}

const ueben: Page = ({ view, query }) => {
  const kapitel = query.get('kapitel') || '';
  const chapter = kapitel ? chapterBySlug(kapitel) : undefined;
  let thema: TopicId | '' = (query.get('thema') as TopicId | null) ?? '';
  if (thema && !TOPICS.some((t) => t.id === thema)) thema = '';
  let modus: Mode = query.get('modus') === 'schwach' ? 'schwach' : 'alle';

  let list: Question[] = [];
  let idx = 0;
  let given: number | string | null = null;
  let checked = false;
  const results: { q: Question; given: number | string | null; ok: boolean }[] = [];

  function setup() {
    const p = store.get();
    view.innerHTML = `<div class="page narrow">
      <h1>Übungsaufgaben</h1>
      <p class="lead">${QUESTIONS.length} eigene Aufgaben im AP1-Stil mit sofortiger Rückmeldung und Erklärung. Jede Runde hat bis zu 10 Aufgaben.</p>
      <div class="card mb">
        <h2>Bereich wählen</h2>
        <div class="seg mb" id="tSeg" role="group" aria-label="Themenbereich">
          <button data-t="" class="${thema ? '' : 'active'}">Alle Bereiche</button>
          ${TOPICS.map((t) => `<button data-t="${t.id}" class="${thema === t.id ? 'active' : ''}">${esc(t.short)}</button>`).join('')}
        </div>
        <h2>Modus</h2>
        <div class="seg mb" id="mSeg" role="group" aria-label="Modus">
          <button data-m="alle" class="${modus === 'alle' ? 'active' : ''}">Alle Aufgaben</button>
          <button data-m="schwach" class="${modus === 'schwach' ? 'active' : ''}">Nur neue &amp; falsche</button>
        </div>
        <div class="actions"><button class="btn primary" id="btnStart">Runde starten</button></div>
      </div>
      <div class="card">
        <h2>Oder gezielt nach Kapitel</h2>
        <div class="deck-list">${CHAPTERS.map((c) => {
          const qs = QUESTIONS.filter((q) => q.chapter === c.slug);
          let a = 0, ok = 0; qs.forEach((q) => { const s = p.questions[q.id]; if (s) { a += s.a; ok += s.c; } });
          const r = pct(ok, a);
          return `<div class="deck"><span><b>${esc(c.title)}</b><br><span class="small dim">${esc(topicById(c.topic).short)} · ${qs.length} Aufgaben</span></span><span class="small mono">${r === null ? 'neu' : r + ' %'}</span><a class="btn sm" href="#/ueben?kapitel=${c.slug}">Üben</a></div>`;
        }).join('')}</div>
      </div>
    </div>`;
    $$('#tSeg button').forEach((b) => b.addEventListener('click', () => { thema = (b.dataset.t as TopicId) || ''; $$('#tSeg button').forEach((x) => x.classList.toggle('active', x === b)); }));
    $$('#mSeg button').forEach((b) => b.addEventListener('click', () => { modus = b.dataset.m as Mode; $$('#mSeg button').forEach((x) => x.classList.toggle('active', x === b)); }));
    $('#btnStart').addEventListener('click', () => start());
  }

  function start(onlyThese?: Question[]) {
    list = onlyThese ? shuffle(onlyThese) : selectQuestions({ kapitel, thema, modus, n: chapter ? 20 : 10 });
    idx = 0; results.length = 0;
    if (!list.length) {
      view.innerHTML = `<div class="page narrow"><h1>Keine Aufgaben gefunden</h1><p class="lead">Für diese Auswahl gibt es keine Aufgaben.</p><a class="btn primary" href="#/ueben">Andere Auswahl</a></div>`;
      return;
    }
    show();
  }

  function show() {
    const q = list[idx];
    given = null; checked = false;
    const c = chapterBySlug(q.chapter)!, t = topicById(c.topic);
    view.innerHTML = `<div class="page narrow">
      <div class="crumbs"><a href="#/ueben">Übungsaufgaben</a>${chapter ? ` › ${esc(chapter.title)}` : thema ? ` › ${esc(topicById(thema).title)}` : ''}</div>
      <div class="progress" aria-hidden="true"><i style="width:${(idx / list.length) * 100}%"></i></div>
      <div class="card q-card">
        <div class="q-head"><span class="tag"><span class="dot" style="background:${t.color}"></span>${esc(c.title)}</span><span class="small dim">Aufgabe ${idx + 1} von ${list.length}</span></div>
        <p class="q-prompt">${esc(q.prompt)}</p>
        <div id="qBody">${questionBody(q, null, false)}</div>
        <div id="fb"></div>
        <div class="actions" style="margin-top:16px"><button class="btn primary" id="btnGo">Antwort prüfen</button><button class="btn ghost" id="btnSkip">Überspringen</button></div>
      </div>
      <p class="small dim" style="text-align:center">${q.kind === 'mc' ? 'Tasten 1–4 wählen eine Antwort · ' : ''}Enter = prüfen bzw. weiter</p>
    </div>`;
    wireQuestion($('#qBody'), q, (v) => { given = v; });
    $('#btnGo').addEventListener('click', go);
    $('#btnSkip').addEventListener('click', () => { if (!checked) { given = null; check(); } });
    const inp = view.querySelector<HTMLInputElement>('#qBody input');
    if (inp && matchMedia('(hover:hover)').matches) inp.focus();
  }

  function check() {
    const q = list[idx];
    checked = true;
    const ok = isCorrect(q, given);
    store.answer(q.id, ok);
    results.push({ q, given, ok });
    $('#qBody').innerHTML = questionBody(q, given, true);
    $('#fb').innerHTML = feedbackHTML(q, given);
    $('#btnGo').textContent = idx < list.length - 1 ? 'Nächste Aufgabe →' : 'Auswertung →';
    $('#btnSkip').hidden = true;
    $('#btnGo').focus();
  }

  function go() {
    if (!checked) {
      if (given === null || given === '') {
        $('#fb').innerHTML = '<div class="feedback warn"><div class="t">Bitte wähle zuerst eine Antwort.</div></div>';
        return;
      }
      check();
      return;
    }
    idx++;
    if (idx < list.length) show(); else summary();
  }

  function summary() {
    const right = results.filter((r) => r.ok).length;
    const wrong = results.filter((r) => !r.ok);
    const r = pct(right, results.length) ?? 0;
    view.innerHTML = `<div class="page narrow">
      <h1>Auswertung</h1>
      <div class="card mb result-hero">
        <div class="ring" style="--p:${r};--c:${r >= 81 ? 'var(--okbar)' : r >= 50 ? 'var(--warnbar)' : 'var(--errbar)'}"><span>${r}%</span></div>
        <div><h2 style="margin:0 0 4px">${right} von ${results.length} richtig</h2>
          <p class="muted" style="margin:0">${r >= 81 ? 'Stark! Weiter so.' : r >= 50 ? 'Gute Basis – schau dir die Fehler unten genau an.' : 'Lies das passende Kapitel noch einmal und versuch es dann erneut.'}</p></div>
      </div>
      ${wrong.length ? `<div class="card mb"><h2>Das solltest du wiederholen</h2><div class="review">${wrong.map((w) => {
        const c = chapterBySlug(w.q.chapter)!;
        return `<details><summary><span class="ic err">✗</span><span>${esc(w.q.prompt)}</span></summary><div class="body">
          <p>Deine Antwort: <b>${w.given === null || w.given === '' ? '—' : esc(w.q.kind === 'mc' ? w.q.options[Number(w.given)] : w.given)}</b></p>
          <p>Richtig: <b>${esc(correctText(w.q))}</b></p><p>${esc(w.q.explanation)}</p>
          <p><a href="#/lernen/${c.slug}">→ Kapitel „${esc(c.title)}“</a></p></div></details>`;
      }).join('')}</div></div>` : ''}
      <div class="actions">
        ${wrong.length ? '<button class="btn primary" id="btnWrong">Falsche nochmal üben</button>' : ''}
        <button class="btn${wrong.length ? '' : ' primary'}" id="btnAgain">Neue Runde</button>
        <a class="btn ghost" href="#/ueben">Bereich wechseln</a>
      </div>
    </div>`;
    $('#btnAgain').addEventListener('click', () => start());
    view.querySelector('#btnWrong')?.addEventListener('click', () => start(wrong.map((w) => w.q)));
  }

  const onKey = (e: KeyboardEvent) => {
    if (!list.length || !$('#btnGo')) return;
    const tag = (e.target as HTMLElement).tagName;
    if (e.key === 'Enter' && !(tag === 'BUTTON' || tag === 'A')) { e.preventDefault(); go(); return; }
    if (!checked && tag !== 'INPUT') {
      const i = optionFromKey(list[idx], e.key);
      if (i !== null) (view.querySelector(`.opt[data-i="${i}"]`) as HTMLButtonElement | null)?.click();
    }
  };
  document.addEventListener('keydown', onKey);

  if (chapter || query.get('thema') || query.get('modus')) start(); else setup();
  return () => document.removeEventListener('keydown', onKey);
};
export default ueben;
