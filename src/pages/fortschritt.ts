import type { Page } from './types';
import { $, esc, bar, pct, pctText, de, confirmClick } from '../lib/dom';
import { store } from '../lib/store';
import { TOPICS, CHAPTERS } from '../content';
import { topicStats, overall } from '../lib/stats';
import { ihkGrade } from '../lib/grading';
import { resetTrainers } from './trainer';

const fortschritt: Page = ({ view }) => {
  function render(msg = '', ok = true) {
    const p = store.get();
    const o = overall(p);
    const ts = topicStats(p);
    const tU = store.trainer('dateneinheiten') || {};
    const tI = store.trainer('subnetting') || {};
    const ex = p.exams;
    const avg = ex.length ? Math.round(ex.reduce((s, e) => s + e.pct, 0) / ex.length) : null;

    view.innerHTML = `<div class="page">
      <h1>Fortschritt &amp; Sicherung</h1>
      <p class="lead">Dein Lernstand auf einen Blick. Alles wird nur lokal in diesem Browser gespeichert.</p>

      <div class="grid g4 mb">
        <div class="kpi"><span class="label">Kapitel gelesen</span><span class="value">${o.read}/${o.chapters}</span></div>
        <div class="kpi"><span class="label">Aufgaben richtig</span><span class="value">${pctText(o.rate)}</span><span class="sub">${de(o.c)} von ${de(o.a)} Versuchen</span></div>
        <div class="kpi"><span class="label">Karten sicher</span><span class="value">${o.mastered}/${o.cards}</span><span class="sub">Fach 4 und 5</span></div>
        <div class="kpi"><span class="label">Simulationen</span><span class="value">${ex.length}</span><span class="sub">${avg === null ? 'noch keine' : `Ø ${avg} % · Note ${ihkGrade(avg).note}`}</span></div>
      </div>

      <div class="card mb"><h2>Nach Themenbereichen</h2>
        <div class="scroll"><table class="data"><thead><tr><th>Bereich</th><th>Gelesen</th><th style="min-width:160px">Aufgaben richtig</th><th>Bearbeitet</th><th>Karten sicher</th></tr></thead><tbody>
        ${ts.map((s) => { const t = TOPICS.find((x) => x.id === s.id)!; return `<tr>
          <td><a href="#/lernen?thema=${t.id}">${esc(t.title)}</a></td>
          <td class="n">${s.read}/${s.chapters}</td>
          <td><div class="row-stat" style="grid-template-columns:1fr 52px">${bar(s.rate)}<span>${pctText(s.rate)}</span></div></td>
          <td class="n">${s.tried}/${s.questions}</td>
          <td class="n">${s.mastered}/${s.cards}</td></tr>`; }).join('')}
        </tbody></table></div>
      </div>

      <div class="grid g2 mb">
        <div class="card"><h2>Trainer</h2>
          <div class="scroll"><table class="data"><thead><tr><th>Trainer</th><th>Gelöst</th><th>Quote</th><th>Beste Serie</th></tr></thead><tbody>
            <tr><td><a href="#/trainer/subnetting">IPv4 &amp; Subnetting</a></td><td class="n">${de(tI.answered || 0)}</td><td class="n">${pctText(pct(tI.correct || 0, tI.answered || 0))}</td><td class="n">${tI.best || 0}</td></tr>
            <tr><td><a href="#/trainer/dateneinheiten">Dateneinheiten</a></td><td class="n">${de(tU.answered || 0)}</td><td class="n">${pctText(pct(tU.correct || 0, tU.answered || 0))}</td><td class="n">${tU.best || 0}</td></tr>
          </tbody></table></div>
          ${Array.isArray(tU.exams) && tU.exams.length ? `<p class="small muted" style="margin:10px 0 0">Prüfungsmodus Dateneinheiten: ${tU.exams.length}× · zuletzt ${tU.exams[tU.exams.length - 1].pct} %</p>` : ''}
        </div>
        <div class="card"><h2>Prüfungstermin</h2>
          <p class="small muted" style="margin-top:0">Trag deinen AP1-Termin ein – die Startseite zeigt dann einen Countdown.</p>
          <div class="actions"><input class="input" type="date" id="examDate" value="${esc(p.settings.examDate || '')}" style="max-width:200px" aria-label="Prüfungstermin">
          <button class="btn" id="btnDate">Speichern</button>${p.settings.examDate ? '<button class="btn ghost" id="btnDateDel">Entfernen</button>' : ''}</div>
        </div>
      </div>

      <div class="card mb"><h2>Kapitel</h2>
        <div class="scroll"><table class="data"><thead><tr><th>Kapitel</th><th>Bereich</th><th>Status</th></tr></thead><tbody>
        ${CHAPTERS.map((c) => `<tr><td><a href="#/lernen/${c.slug}">${esc(c.title)}</a></td><td>${esc(TOPICS.find((t) => t.id === c.topic)!.short)}</td><td>${p.chapters[c.slug] ? `<span class="tag ok">✓ ${new Date(p.chapters[c.slug].readAt).toLocaleDateString('de-DE')}</span>` : '<span class="dim">offen</span>'}</td></tr>`).join('')}
        </tbody></table></div>
      </div>

      <div class="card"><h2>Lernstand sichern</h2>
        <p class="muted" style="margin-top:0">Mit einer Sicherungsdatei nimmst du deinen Lernstand auf einen anderen PC oder Browser mit – inklusive der Trainer-Statistik.</p>
        <div class="actions">
          <button class="btn primary" id="btnExport">⬇ Sicherung speichern</button>
          <button class="btn" id="btnImport">⬆ Sicherung laden</button>
          <button class="btn ghost" id="btnReset">↺ Alles zurücksetzen</button>
          <input type="file" id="file" accept=".json,application/json" hidden>
        </div>
        <div class="msg ${ok ? 'ok' : 'err'}" id="msg" role="status">${esc(msg)}</div>
      </div>
    </div>`;

    $('#btnDate').addEventListener('click', () => {
      const v = ($('#examDate') as HTMLInputElement).value;
      store.update((x) => { if (v) x.settings.examDate = v; else delete x.settings.examDate; });
      render(v ? 'Prüfungstermin gespeichert.' : 'Prüfungstermin entfernt.');
    });
    view.querySelector('#btnDateDel')?.addEventListener('click', () => { store.update((x) => { delete x.settings.examDate; }); render('Prüfungstermin entfernt.'); });
    $('#btnExport').addEventListener('click', () => {
      const blob = new Blob([store.exportJSON()], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `AP1-Pruefungskompass-Sicherung-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      render('Sicherung wurde gespeichert (Ordner „Downloads“).');
    });
    $('#btnImport').addEventListener('click', () => $('#file').click());
    $('#file').addEventListener('change', async (e) => {
      const f = (e.target as HTMLInputElement).files?.[0];
      if (!f) return;
      try { store.importJSON(await f.text()); resetTrainers(); render('Sicherung geladen.'); }
      catch { render('Diese Datei ist keine gültige Sicherung des AP1 Prüfungskompass.', false); }
    });
    confirmClick($('#btnReset') as HTMLButtonElement, 'Wirklich alles löschen?', () => { store.reset(); resetTrainers(); render('Lernstand wurde zurückgesetzt.'); });
  }
  render();
};
export default fortschritt;
