import type { Page } from './types';
import { $, $$, esc, shuffle, bar, pct, confirmClick } from '../lib/dom';
import { store, type ExamResult } from '../lib/store';
import { QUESTIONS, TOPICS, chapterBySlug } from '../content';
import type { Question, TopicId } from '../content/types';
import { isCorrect, correctText, ihkGrade } from '../lib/grading';
import { questionBody, wireQuestion, optionFromKey } from '../lib/question-ui';

const PER_TOPIC = 4;               // 5 Bereiche × 4 = 20 Aufgaben
const MINUTES = 30;

interface Exam { qs: Question[]; answers: (number | string | null)[]; flags: boolean[]; idx: number; start: number; result?: ExamResult }
let exam: Exam | null = null;      // bleibt beim Seitenwechsel erhalten

export function buildExam(rnd = Math.random): Question[] {
  const qs: Question[] = [];
  TOPICS.forEach((t) => {
    const pool = shuffle(QUESTIONS.filter((q) => chapterBySlug(q.chapter)!.topic === t.id), rnd);
    // möglichst verschiedene Kapitel je Bereich
    const seen = new Set<string>(), pick: Question[] = [];
    for (const q of pool) if (pick.length < PER_TOPIC && !seen.has(q.chapter)) { pick.push(q); seen.add(q.chapter); }
    for (const q of pool) if (pick.length < PER_TOPIC && !pick.includes(q)) pick.push(q);
    qs.push(...pick);
  });
  return shuffle(qs, rnd);
}

export function grade(qs: Question[], answers: (number | string | null)[], seconds: number, now = Date.now()): ExamResult {
  const perTopic: ExamResult['perTopic'] = {};
  let score = 0;
  qs.forEach((q, i) => {
    const t = chapterBySlug(q.chapter)!.topic as TopicId;
    const ok = isCorrect(q, answers[i]);
    const s = (perTopic[t] ??= { a: 0, c: 0 });
    s.a++; if (ok) { s.c++; score++; }
  });
  const p = Math.round((score / qs.length) * 100);
  return { date: now, score, max: qs.length, pct: p, seconds, perTopic };
}

const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.max(0, s) % 60).padStart(2, '0')}`;

const pruefung: Page = ({ view }) => {
  let timer = 0;

  function intro() {
    const p = store.get();
    const hist = p.exams.slice(-8).reverse();
    view.innerHTML = `<div class="page narrow">
      <h1>Prüfungssimulation</h1>
      <p class="lead">Teste dich unter Prüfungsbedingungen: gemischte Aufgaben aus allen fünf Bereichen, Zeitlimit und Auswertung erst am Ende – mit Note nach dem IHK-Notenschlüssel.</p>
      <div class="card mb">
        <h2>So läuft es ab</h2>
        <ul style="margin:0 0 16px;padding-left:20px">
          <li><b>${PER_TOPIC * TOPICS.length} Aufgaben</b> (${PER_TOPIC} je Bereich), <b>${MINUTES} Minuten</b></li>
          <li>Du kannst vor- und zurückspringen und Aufgaben markieren.</li>
          <li>Keine Lösungen während der Simulation. Bei Zeitablauf wird automatisch abgegeben.</li>
          <li>Notenschlüssel: ab 92 % sehr gut · 81 % gut · 67 % befriedigend · 50 % ausreichend · 30 % mangelhaft</li>
        </ul>
        <p class="small dim">Hinweis: Die echte AP1 dauert 90 Minuten und enthält offene Aufgaben mit Punkten. Diese Simulation trainiert Wissen und Rechenwege unter Zeitdruck.</p>
        <div class="actions"><button class="btn primary" id="btnStart">Simulation starten</button><a class="btn" href="#/trainer/dateneinheiten?auswahl=pruefung">Prüfungsmodus Dateneinheiten</a></div>
      </div>
      ${hist.length ? `<div class="card"><h2>Bisherige Simulationen</h2><div class="scroll"><table class="data"><thead><tr><th>Datum</th><th>Punkte</th><th>Ergebnis</th><th>Note</th><th>Zeit</th></tr></thead><tbody>
        ${hist.map((e) => `<tr><td>${new Date(e.date).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' })}</td><td class="n">${e.score}/${e.max}</td><td class="n">${e.pct} %</td><td>${ihkGrade(e.pct).note} (${ihkGrade(e.pct).text})</td><td class="n">${mmss(e.seconds)}</td></tr>`).join('')}
      </tbody></table></div></div>` : ''}
    </div>`;
    $('#btnStart').addEventListener('click', () => {
      const qs = buildExam();
      exam = { qs, answers: qs.map(() => null), flags: qs.map(() => false), idx: 0, start: Date.now() };
      run();
    });
  }

  const left = () => (exam ? MINUTES * 60 - Math.floor((Date.now() - exam.start) / 1000) : 0);

  function run() {
    const e = exam!;
    const q = e.qs[e.idx];
    const c = chapterBySlug(q.chapter)!;
    view.innerHTML = `<div class="page narrow">
      <div class="exam-bar"><h1 style="margin:0;font-size:1.3rem">Prüfungssimulation</h1><span class="timer" id="timer" aria-live="off">${mmss(left())}</span></div>
      <div class="progress" aria-hidden="true"><i style="width:${(e.answers.filter((a) => a !== null && a !== '').length / e.qs.length) * 100}%"></i></div>
      <div class="card q-card">
        <div class="q-head"><span class="small dim">Aufgabe ${e.idx + 1} von ${e.qs.length} · ${esc(TOPICS.find((t) => t.id === c.topic)!.short)}</span>
          <button class="btn sm ghost" id="btnFlag">${e.flags[e.idx] ? '★ markiert' : '☆ markieren'}</button></div>
        <p class="q-prompt">${esc(q.prompt)}</p>
        <div id="qBody">${questionBody(q, e.answers[e.idx], false)}</div>
        <div class="actions" style="margin-top:18px">
          <button class="btn" id="btnPrev" ${e.idx === 0 ? 'disabled' : ''}>← Zurück</button>
          ${e.idx < e.qs.length - 1 ? '<button class="btn primary" id="btnNext">Weiter →</button>' : ''}
          <span style="flex:1"></span>
          <button class="btn" id="btnSubmit">Abgeben</button>
        </div>
        <div class="qnav" aria-label="Aufgabenübersicht">${e.qs.map((_, i) => `<button type="button" data-i="${i}" class="${e.answers[i] !== null && e.answers[i] !== '' ? 'done' : ''}${e.flags[i] ? ' flag' : ''}${i === e.idx ? ' cur' : ''}" aria-label="Aufgabe ${i + 1}">${i + 1}</button>`).join('')}</div>
      </div>
    </div>`;
    wireQuestion($('#qBody'), q, (v) => {
      e.answers[e.idx] = v;
      const b = view.querySelector(`.qnav button[data-i="${e.idx}"]`);
      b?.classList.toggle('done', v !== null && v !== '');
    });
    const go = (i: number) => { e.idx = i; run(); };
    view.querySelector('#btnPrev')?.addEventListener('click', () => go(e.idx - 1));
    view.querySelector('#btnNext')?.addEventListener('click', () => go(e.idx + 1));
    $('#btnFlag').addEventListener('click', () => { e.flags[e.idx] = !e.flags[e.idx]; run(); });
    $$('.qnav button').forEach((b) => b.addEventListener('click', () => go(Number(b.dataset.i))));
    const open = e.answers.filter((a) => a === null || a === '').length;
    confirmClick($('#btnSubmit') as HTMLButtonElement, open ? `${open} offen – wirklich abgeben?` : 'Wirklich abgeben?', finish);
    const inp = view.querySelector<HTMLInputElement>('#qBody input');
    if (inp && matchMedia('(hover:hover)').matches) inp.focus();
  }

  function tick() {
    if (!exam || exam.result) return;
    const s = left();
    const el = document.getElementById('timer');
    if (el) { el.textContent = mmss(s); el.classList.toggle('low', s <= 300); }
    if (s <= 0) finish();
  }

  function finish() {
    const e = exam!;
    const secs = Math.min(MINUTES * 60, Math.round((Date.now() - e.start) / 1000));
    e.result = grade(e.qs, e.answers, secs);
    store.update((p) => { p.exams.push(e.result!); if (p.exams.length > 50) p.exams.shift(); });
    result();
  }

  function result() {
    const e = exam!, r = e.result!;
    const g = ihkGrade(r.pct);
    const col = r.pct >= 81 ? 'var(--okbar)' : r.pct >= 50 ? 'var(--warnbar)' : 'var(--errbar)';
    view.innerHTML = `<div class="page narrow">
      <h1>Ergebnis der Simulation</h1>
      <div class="card mb result-hero">
        <div class="ring" style="--p:${r.pct};--c:${col}"><span>${r.pct}%</span></div>
        <div><h2 style="margin:0 0 4px">${r.score} von ${r.max} Aufgaben richtig</h2>
          <div class="muted">Bearbeitungszeit ${mmss(r.seconds)} von ${MINUTES}:00</div>
          <div class="grade">Note ${g.note} – ${g.text}</div></div>
      </div>
      <div class="card mb"><h2>Nach Bereichen</h2>
        ${TOPICS.map((t) => { const s = r.perTopic[t.id]; if (!s) return ''; const v = pct(s.c, s.a); return `<div class="row-stat" style="grid-template-columns:200px 1fr 70px;margin:8px 0"><span>${esc(t.title)}</span>${bar(v)}<span>${s.c}/${s.a}</span></div>`; }).join('')}
      </div>
      <div class="card mb"><h2>Alle Aufgaben mit Lösung</h2><div class="review">
        ${e.qs.map((q, i) => {
          const ok = isCorrect(q, e.answers[i]);
          const a = e.answers[i];
          const c = chapterBySlug(q.chapter)!;
          return `<details${ok ? '' : ' open'}><summary><span class="ic ${ok ? 'ok' : 'err'}">${ok ? '✓' : '✗'}</span><span><b>${i + 1}.</b> ${esc(q.prompt)}</span></summary><div class="body">
            <p>Deine Antwort: <b>${a === null || a === '' ? '— (nicht beantwortet)' : esc(q.kind === 'mc' ? q.options[Number(a)] : a)}</b></p>
            ${ok ? '' : `<p>Richtig: <b>${esc(correctText(q))}</b></p>`}<p>${esc(q.explanation)}</p><p><a href="#/lernen/${c.slug}">→ ${esc(c.title)}</a></p></div></details>`;
        }).join('')}
      </div></div>
      <div class="actions"><button class="btn primary" id="btnNew">Neue Simulation</button><a class="btn" href="#/fortschritt">Zum Fortschritt</a></div>
    </div>`;
    $('#btnNew').addEventListener('click', () => { exam = null; intro(); });
  }

  const onKey = (ev: KeyboardEvent) => {
    if (!exam || exam.result || !document.getElementById('qBody')) return;
    if ((ev.target as HTMLElement).tagName === 'INPUT') {
      if (ev.key === 'Enter') { ev.preventDefault(); view.querySelector<HTMLButtonElement>('#btnNext')?.click(); }
      return;
    }
    const i = optionFromKey(exam.qs[exam.idx], ev.key);
    if (i !== null) (view.querySelector(`.opt[data-i="${i}"]`) as HTMLButtonElement | null)?.click();
    if (ev.key === 'ArrowRight') view.querySelector<HTMLButtonElement>('#btnNext')?.click();
    if (ev.key === 'ArrowLeft') view.querySelector<HTMLButtonElement>('#btnPrev:not(:disabled)')?.click();
  };
  document.addEventListener('keydown', onKey);
  timer = window.setInterval(tick, 500);

  if (exam && exam.result) result();
  else if (exam) { if (left() <= 0) finish(); else run(); }
  else intro();

  return () => {
    clearInterval(timer);
    document.removeEventListener('keydown', onKey);
    if (exam?.result) exam = null; // nach dem Ergebnis beim nächsten Besuch wieder die Übersicht
  };
};
export default pruefung;
