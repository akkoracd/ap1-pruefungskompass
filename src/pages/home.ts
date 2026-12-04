import type { Page } from './types';
import { esc, bar, pctText, pct, de } from '../lib/dom';
import { store } from '../lib/store';
import { TOPICS } from '../content';
import { topicStats, overall, nextStep } from '../lib/stats';
import { ihkGrade } from '../lib/grading';

const DAY = 86_400_000;

const home: Page = ({ view }) => {
  const p = store.get();
  const o = overall(p);
  const ts = topicStats(p);
  const next = nextStep(p);
  const lastExam = p.exams[p.exams.length - 1];
  const tU = store.trainer('dateneinheiten') || {};
  const tI = store.trainer('subnetting') || {};

  let countdown = '';
  if (p.settings.examDate) {
    const days = Math.ceil((new Date(p.settings.examDate + 'T00:00:00').getTime() - Date.now()) / DAY);
    countdown = days >= 0
      ? `<div class="countdown"><b>${days}</b><span>${days === 1 ? 'Tag' : 'Tage'} bis zur AP1<br><span class="small dim">${new Date(p.settings.examDate).toLocaleDateString('de-DE')}</span></span></div>`
      : `<div class="countdown"><span>AP1-Termin vorbei – <a href="#/fortschritt">neuen Termin eintragen</a></span></div>`;
  } else {
    countdown = `<a class="countdown" href="#/fortschritt" style="text-decoration:none;color:inherit"><span>📅 <b style="font-size:1rem;font-family:inherit">Prüfungstermin eintragen</b><br><span class="small dim">für deinen Countdown</span></span></a>`;
  }

  view.innerHTML = `<div class="page">
    <div class="hero">
      <div><h1>AP1 Prüfungskompass</h1>
        <p class="lead">Deine Vorbereitung auf Teil 1 der Abschlussprüfung „Einrichten eines IT-gestützten Arbeitsplatzes“: lernen, üben, wiederholen und unter Prüfungsbedingungen testen.</p></div>
      ${countdown}
    </div>

    <div class="next">
      <div><span class="tag">💡 Dein nächster Schritt</span><h2 style="margin-top:8px">${esc(next.title)}</h2><p>${esc(next.text)}</p></div>
      <a class="btn primary" href="${next.href}">${esc(next.cta)} →</a>
    </div>

    <div class="grid g4 mb">
      <div class="kpi"><span class="label">Lernthemen</span><span class="value">${o.read}/${o.chapters}</span><span class="sub">Kapitel gelesen</span></div>
      <div class="kpi"><span class="label">Übungsaufgaben</span><span class="value">${pctText(o.rate)}</span><span class="sub">${o.tried} von ${o.questions} bearbeitet</span></div>
      <div class="kpi"><span class="label">Karteikarten</span><span class="value">${o.mastered}/${o.cards}</span><span class="sub">${o.due ? `${o.due} heute fällig` : 'sicher gelernt (Fach 4–5)'}</span></div>
      <div class="kpi"><span class="label">Simulation</span><span class="value">${lastExam ? lastExam.pct + ' %' : '–'}</span><span class="sub">${lastExam ? `zuletzt · Note ${ihkGrade(lastExam.pct).note}` : 'noch nicht gemacht'}</span></div>
    </div>

    <h2 style="font-size:1.15rem;margin:8px 0 12px">Themenbereiche</h2>
    <div class="grid g3 mb">
      ${TOPICS.map((t) => {
        const s = ts.find((x) => x.id === t.id)!;
        return `<a class="card topic-card" href="#/lernen?thema=${t.id}">
          <div class="topic-head"><span class="topic-icon" style="background:${t.color}">${esc(t.icon)}</span><span><b>${esc(t.title)}</b><span class="small dim">${s.chapters} Kapitel · ${s.questions} Aufgaben</span></span></div>
          <div class="row-stat"><span>Gelesen</span>${bar(pct(s.read, s.chapters), 'gelesen', 'progress')}<span>${s.read}/${s.chapters}</span></div>
          <div class="row-stat"><span>Aufgaben richtig</span>${bar(s.rate)}<span>${pctText(s.rate)}</span></div>
        </a>`;
      }).join('')}
      <a class="card topic-card" href="#/pruefung">
        <div class="topic-head"><span class="topic-icon" style="background:linear-gradient(135deg,#6366f1,#0ea5e9)">✓</span><span><b>Prüfungssimulation</b><span class="small dim">gemischt aus allen Bereichen</span></span></div>
        <p class="small muted" style="margin:0">${p.exams.length ? `${p.exams.length} Simulation${p.exams.length > 1 ? 'en' : ''} gemacht · Durchschnitt ${Math.round(p.exams.reduce((s, e) => s + e.pct, 0) / p.exams.length)} %` : '20 Aufgaben · 30 Minuten · Note nach IHK-Schlüssel'}</p>
      </a>
    </div>

    <h2 style="font-size:1.15rem;margin:8px 0 12px">Interaktive Trainer</h2>
    <div class="grid g2">
      <a class="card tool" href="#/trainer/subnetting"><span class="tool-logo" style="background:linear-gradient(135deg,#6366f1,#0ea5e9);font-size:.82rem">IPv4</span>
        <span><b>IPv4 &amp; Subnetting</b><p>VLSM · IP-Analyse · Subnetze teilen · Maske ↔ Präfix</p></span>
        <span class="stats">${de(tI.answered || 0)} gelöst<br>${pctText(pct(tI.correct || 0, tI.answered || 0))}</span></a>
      <a class="card tool" href="#/trainer/dateneinheiten"><span class="tool-logo">01</span>
        <span><b>Dateneinheiten</b><p>bit/Byte · dezimal/binär · Prüfungsmodus</p></span>
        <span class="stats">${de(tU.answered || 0)} gelöst<br>${pctText(pct(tU.correct || 0, tU.answered || 0))}</span></a>
    </div>

    <p class="disclaimer">Alle Texte und Aufgaben sind eigene Übungsinhalte im Stil der AP1 – keine Original-IHK-Prüfungsaufgaben. Dein Lernstand bleibt nur auf diesem Gerät.</p>
  </div>`;
};
export default home;
