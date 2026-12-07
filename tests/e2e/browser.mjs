/**
 * Browser-Tests (End-to-End) mit playwright-core und einem lokal installierten Chrome/Chromium.
 * Voraussetzung: `npm run build && npm run preview` läuft in einem zweiten Terminal.
 * Start: `npm run test:e2e`  (Chrome-Pfad optional über CHROME_PATH, Adresse über BASE_URL)
 */
import { chromium } from 'playwright-core';

const base = process.env.BASE_URL ?? 'http://localhost:4321';
const executablePath = process.env.CHROME_PATH ?? '/usr/bin/google-chrome';
const browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors = [];
page.on('pageerror', (e) => errors.push(`${page.url()}: ${e.message}`));
page.on('console', (m) => m.type() === 'error' && errors.push(`${page.url()}: ${m.text()}`));
page.on('dialog', (d) => d.accept());
const results = [];
const ok = (name, cond) => results.push(`${cond ? 'PASS' : 'FAIL'}  ${name}`);
const text = async (sel) => ((await page.locator(sel).first().textContent()) ?? '').trim();

/** Füllt eine Aufgabe mit der Musterlösung aus (liest die eingebettete Aufgabe). */
async function solve(article, { check = true, wrong = false } = {}) {
  const t = JSON.parse(await article.locator('script.task-data').textContent());
  if (t.type === 'single') await article.locator(`input[value="${wrong ? t.options.find((o) => o.id !== t.correct).id : t.correct}"]`).check();
  if (t.type === 'multi') for (const c of wrong ? [] : t.correct) await article.locator(`input[value="${c}"]`).check();
  if (t.type === 'fields')
    for (const f of t.fields) {
      const v = String(Array.isArray(f.answer) ? f.answer[0] : f.answer);
      await article.locator(`input[name="${f.id}"]`).fill(wrong ? 'falsch' : f.kind === 'number' ? v.replace('.', ',') : v);
    }
  if (t.type === 'match') for (const [i, p] of t.pairs.entries()) await article.locator(`select[name="${i}"]`).selectOption(wrong ? '' : p.right);
  if (t.type === 'text') {
    await article.locator('textarea').fill('Antwort');
    if (check) {
      await article.locator('.act-reveal').click();
      if (!wrong) for (const b of await article.locator('input[name=criteria]').all()) await b.check();
      await article.locator('.act-check').click();
    }
    return t;
  }
  if (check) await article.locator('.act-check').click();
  return t;
}

// 1. Alle Seiten laden
const sm = await (await fetch(`${base}/sitemap-0.xml`)).text();
const urls = [...sm.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].replace(/^https?:\/\/[^/]+/, base));
let bad = 0;
for (const u of urls) {
  const r = await page.goto(u);
  if (!r || r.status() !== 200) {
    bad++;
    results.push('FAIL load ' + u);
  }
}
ok(`Alle ${urls.length} Seiten der Sitemap laden mit Status 200`, bad === 0);

// 2. Interaktive Werkzeuge
await page.goto(`${base}/lernen/subnetting-ipv4`);
ok('Subnetting-Rechner: 192.168.10.77/26 → 192.168.10.64/26', (await text('[data-out=network]')) === '192.168.10.64/26');
await page.locator('[data-role=prefix]').first().fill('20');
await page.locator('[data-role=ip]').first().fill('10.4.37.200');
ok('Subnetting-Rechner: /20 → Broadcast 10.4.47.255', (await text('[data-out=broadcast]')) === '10.4.47.255');
const sub = page.locator('article.task[data-task-id=subnet-27-host-150]');
if (!(await sub.isVisible())) await page.locator('details.more-tasks summary').click();
for (const [n, v] of [['mask', '255.255.255.224'], ['net', '192.168.4.128'], ['first', '192.168.4.129'], ['last', '192.168.4.158'], ['bc', '192.168.4.191']]) await sub.locator(`input[name=${n}]`).fill(v);
await sub.locator('.act-check').click();
ok('Teilpunkte: 4 von 5 Feldern → 4 / 5 Punkte', (await sub.locator('.task-result').textContent()).startsWith('4 / 5'));
await page.goto(`${base}/lernen/raid`);
await page.locator('.raid .disk').nth(0).click();
ok('RAID 5: eine Platte ausgefallen → degradiert', (await text('.raid [data-out=status]')).startsWith('degradiert'));
await page.locator('.raid .disk').nth(1).click();
ok('RAID 5: zwei Platten ausgefallen → Datenverlust', (await text('.raid [data-out=status]')) === 'Datenverlust');
await page.goto(`${base}/lernen/ipv6`);
ok('IPv6-Werkzeug kürzt nach RFC 5952', (await text('[data-out=short]')) === '2001:db8::a1:0:0:42/64');
await page.goto(`${base}/lernen/firewall-und-vpn`);
await page.locator('.fw select').selectOption('3');
const verdict = await text('.fw [data-out=verdict]');
ok('Firewall-Simulator: Gäste-SMB erlaubt durch Regel 30, Regel 40 nie erreicht', verdict.includes('Regel 30') && verdict.includes('40'));

// 3. Kapitel abschließen und markieren
await page.goto(`${base}/lernen/raid`);
const quizIds = (await page.locator('#wissensabfrage').getAttribute('data-quiz')).split(',');
for (const id of quizIds) await solve(page.locator(`#wissensabfrage article.task[data-task-id="${id}"]`));
ok(`Wissensabfrage: ${quizIds.length} von ${quizIds.length} bearbeitet, 100 %`, (await text('[data-quiz-done]')) === String(quizIds.length) && (await text('[data-quiz-ratio]')) === '100 %');
ok('Status vor dem Lesen: „In Bearbeitung“', (await text('[data-status-badge]')) === 'In Bearbeitung');
await page.click('#mark-read');
ok('Status nach dem Lesen: „Abgeschlossen“', (await text('[data-status-badge]')) === 'Abgeschlossen');
ok('Seitenleiste markiert das Kapitel als abgeschlossen', (await page.locator('[data-lesson-link=raid]').getAttribute('data-status')) === 'abgeschlossen');
await page.goto(`${base}/lernen/dsgvo-und-datenschutz`);
await page.click('#flag');
ok('Kapitel als schwierig markiert', await page.locator('[data-flag-badge]').isVisible());
// eine Aufgabe absichtlich falsch → Schwäche und fällige Wiederholung
await solve(page.locator('#wissensabfrage article.task').first(), { wrong: true });

// 4. Lernstand
await page.goto(`${base}/fortschritt`);
ok('Lernstand: 1 Kapitel abgeschlossen', (await text('#k-done')).startsWith('1 /'));
ok('Lernstand: Empfehlung für das markierte Kapitel steht oben', (await text('#recs li')).includes('Datenschutz'));
ok('Lernstand: markiertes Kapitel gelistet', (await text('#flagged')).includes('Datenschutz'));
ok('Lernstand: Thema mit Lernbedarf erkannt', (await page.locator('#t-lernbedarf li a').count()) >= 1);
ok('Lernstand: RAID als beherrscht', (await text('#t-beherrscht')).includes('RAID'));
await page.goto(`${base}/themen/hardware`);
ok('Bereichsseite zeigt „Abgeschlossen“ beim RAID-Kapitel', (await page.locator('a[data-lesson=raid]').first().getAttribute('data-status')) === 'abgeschlossen');

// 5. Lernmodus
await page.goto(`${base}/training?modus=markiert&anzahl=5`);
ok('Lernmodus „markiert“: Aufgaben verfügbar', (await text('#tr-pool')).includes('verfügbar'));
await page.goto(`${base}/training?modus=wiederholung`);
ok('Lernmodus „Wiederholung“: falsch beantwortete Aufgabe ist fällig', (await text('#tr-pool')).startsWith('1 '));
await page.goto(`${base}/training?modus=pruefungsmix&anzahl=5`);
await page.click('#tr-start');
ok('Prüfungsmix: Runde mit 5 Aufgaben', (await text('#tr-pos')) === 'Aufgabe 1 von 5');
ok('„Weiter“ ist vor dem Prüfen gesperrt', await page.locator('#tr-next').isDisabled());
await solve(page.locator('.tr-task:not([hidden]) article.task'));
ok('„Weiter“ ist nach dem Prüfen aktiv', await page.locator('#tr-next').isEnabled());
await page.click('#tr-next');
for (let i = 0; i < 4; i++) await page.click('#tr-skip');
ok('Prüfungsmix: Auswertung zeigt 1 von 5 bearbeitet', (await text('#sum-note')).includes('1 von 5'));

// 6. Übungsprüfung 3 vollständig
await page.goto(`${base}/ap1/simulation/uebungspruefung-3`);
await page.click('#start');
const meta = JSON.parse(await page.locator('#sim-meta').textContent());
for (const t of meta.tasks) await solve(page.locator(`#exam article.task[data-task-id="${t.id}"]`), { check: false });
await page.click('#submit');
for (const t of meta.tasks.filter((t) => t.type === 'text'))
  for (const b of await page.locator(`#exam article.task[data-task-id="${t.id}"] input[name=criteria]`).all()) await b.check();
ok(`Übungsprüfung 3: ${meta.tasks.length} Aufgaben, 100 / 100 Punkte`, (await text('#r-points')) === '100 / 100');
ok('Übungsprüfung 3: Note 1', (await text('#r-note')) === '1 · sehr gut');
ok('Auswertung: Tabelle nach Bereichen', (await page.locator('#r-areas tbody tr').count()) >= 4);
ok('Auswertung: keine Aufgabe mit Punktverlust', (await text('#r-lost')).startsWith('Keine'));
await page.click('#save');

// 7. Suche, Ports, Rechenaufgaben, Navigation
await page.goto(`${base}/suche?q=dhcp`);
await page.waitForSelector('.hit');
ok('Suche „dhcp“ liefert Treffer, DHCP-Kapitel dabei', (await page.locator('.hit a[href="/lernen/dhcp-und-dns"]').count()) === 1);
await page.goto(`${base}/suche?q=443`);
await page.waitForSelector('.hit');
ok('Suche „443“: erster Treffer ist der Port', (await page.locator('.hit').first().textContent()).includes('Port 443'));
await page.goto(`${base}/ports`);
await page.fill('#p-q', 'smb');
ok('Ports-Filter „smb“: genau 1 Eintrag', (await text('#p-count')).startsWith('1 von'));
await page.goto(`${base}/rechenaufgaben`);
const calc = page.locator('#energie article.task').first();
await solve(calc);
ok('Rechenaufgaben: Aufgabe lässt sich lösen', (await calc.locator('.task-result').textContent()).includes('Punkte'));
await page.goto(`${base}/glossar`);
await page.keyboard.press('/');
ok('Taste „/“ fokussiert die Suche', await page.evaluate(() => document.activeElement?.id === 'site-search'));


// v0.3 – Themen-Radar
await page.goto(`${base}/ap1/themen-radar`);
ok('Themen-Radar nennt Datenbasis (11 Prüfungen) und externe Quelle', (await text('.source-note')).includes('11 ausgewertete AP1-Prüfungen') && (await text('.source-note')).includes('keine Veröffentlichung der IHK'));
ok('Themen-Radar: 19 Cluster, 131 Einzelthemen', (await page.locator('#cbars .cbar').count()) === 19 && (await page.locator('#t-body tr').count()) === 131);
await page.locator('#metric button[data-metric=quote]').click();
ok('Themen-Radar: Umschalten auf Häufigkeit sortiert Hardware (100 %) nach oben', (await text('#cbars .cbar .cbar-val')) === '100 %');
await page.fill('#t-filter', 'sql');
ok('Themen-Radar: Filter „sql“ zeigt 1 Thema', (await text('#t-count')).startsWith('1 von'));
await page.locator('#c-datenbanken .row-toggle').click();
ok('Themen-Radar: Heatmap-Zeile öffnet Einzelthemen und Kapitel', await page.locator('#cd-datenbanken').isVisible());
ok('Themen-Radar: 6 Empfehlungen', (await page.locator('#next li').count()) === 6);


// v0.3 – Freitext: Vergleich, Begriffshinweise, Vorschlag übernehmen
await page.goto(`${base}/lernen/firewall-und-vpn`);
const ft = page.locator('article.task[data-task-id=fw-dmz-begruenden]');
if (!(await ft.isVisible())) await page.locator('details.more-tasks summary').click();
await ft.locator('textarea').fill('Der Webserver ist aus dem Internet erreichbar. Deshalb steht er in einer DMZ, damit er vom LAN getrennt ist.');
await ft.locator('.act-reveal').click();
ok('Freitext: eigene Antwort steht neben der Musterlösung', (await ft.locator('[data-echo]').textContent()).includes('DMZ'));
ok('Freitext: erwartete Inhalte und typische Fehler werden angezeigt', (await ft.locator('.expected li').count()) === 3 && (await ft.locator('.errors li').count()) === 3);
ok('Freitext: Begriffshinweis 2 von 3 Kriterien (nur Orientierung)', (await ft.locator('[data-auto-text]').textContent()).includes('Zu 2 von 3 Kriterien'));
await ft.locator('.act-apply-hints').click();
await ft.locator('.act-check').click();
ok('Freitext: übernommener Vorschlag ergibt 2,5 / 4 Punkte (selbst bewertet)', (await ft.locator('.task-result').textContent()).startsWith('2,5 / 4'));

// 8. Kleine Bildschirme: kein horizontales Scrollen
/* ------------------------------- IT-Labor (v0.3) ------------------------------- */
await page.goto(base + '/labor');
ok('IT-Labor: 11 Stationen verlinkt', (await page.locator('a.station').count()) === 11);
await page.goto(base + '/labor/netzwerk-konfigurieren');
await page.fill('#nc-ip', '192.168.50.20');
await page.fill('#nc-mask', '/24');
await page.fill('#nc-gw', '192.168.50.1');
await page.fill('#nc-dns', '192.168.50.2');
await page.click('#nc-check');
ok('Labor Netzwerk: Adresskonflikt mit Drucker wird gemeldet', (await text('#nc-checks')).includes('Netzwerkdrucker'));
await page.fill('#nc-ip', '192.168.50.30');
await page.click('#nc-check');
ok('Labor Netzwerk: korrekte Konfiguration besteht alle Tests', (await page.locator('#nc-tests li.lv-ok').count()) === 4);
await page.goto(base + '/labor/netzwerkfehler');
await page.click('button[data-cmd="ipconfig /all"]');
const termOut = await text('.term');
const faultIds = { 'Medium getrennt': 'kabel', '169.254.': 'dhcp', '192.168.50.254': 'gateway', '192.168.50.3': 'dns', '255.255.255.128': 'maske', Duplikat: 'konflikt' };
const guess = Object.entries(faultIds).find(([k]) => termOut.includes(k))?.[1];
await page.selectOption('#f-diag', guess ?? '');
await page.click('#f-check');
ok('Labor Fehlersuche: Diagnose aus ipconfig-Ausgabe wird als richtig erkannt', (await page.locator('#f-feedback.ok').count()) === 1);
await page.goto(base + '/labor/dns-dhcp');
for (let i = 0; i < 3; i++) await page.click('[data-go="1"]');
ok('Labor DHCP: vierter Schritt ist DHCPACK', (await text('.st-title')).includes('DHCPACK'));
await page.goto(base + '/labor/schreibtischtest');
const cells = page.locator('.trace input');
const vals = ['wahr', '1', 'falsch', '1', 'wahr', '4', 'falsch', '4', 'wahr', '9'];
for (let i = 0; i < vals.length; i++) await cells.nth(i).fill(vals[i]);
await page.fill('#dc-out', '9');
await page.click('#dc-check');
ok('Labor Schreibtischtest: richtige Tabelle ergibt 10 von 10', (await text('#dc-result')).startsWith('10 von 10'));
await page.goto(base + '/labor/netzplan');
await page.click('#np-solve');
ok('Labor Netzplan: Dauer 12, kritischer Pfad A → B → E → F', (await text('#np-summary')).includes('A → B → E → F'));
await page.goto(base + '/labor/hardware');
await page.click('[data-mode="suchen"]');
const wanted = (await text('.hw .task')).replace('Finde: ', '').split(' · ')[0];
await page.click(`.part[aria-label="${wanted}"]`);
ok('Labor Hardware: Suchspiel erkennt richtigen Klick', (await page.locator('.part.done').count()) === 1);

/* ------------------------------ Karteikarten (v0.3) ------------------------------ */
await page.goto(base + '/karteikarten');
await page.evaluate(() => localStorage.removeItem('kompass:progress:v1'));
await page.reload();
ok('Karteikarten: Standardrunde mit 10 neuen Karten', (await text('#c-info')).startsWith('10 Karten'));
await page.click('#c-start');
await page.click('#c-flip');
ok('Karteikarten: Antwort wird nach dem Umdrehen angezeigt', (await page.locator('#c-back').isVisible()) && (await text('#c-back')).length > 30);
await page.click('[data-rate="nicht"]');
await page.click('#c-flip');
await page.click('[data-rate="gewusst"]');
await page.click('#c-stop');
ok('Karteikarten: nicht gewusste Karte ist sofort wieder fällig', (await text('#s-due')) === '1');
const cardState = await page.evaluate(() => Object.values(JSON.parse(localStorage.getItem('kompass:progress:v1')).cards).map((c) => c.box).sort().join(','));
ok('Karteikarten: Fächer 1 und 2 im Lernstand gespeichert', cardState === '1,2');
await page.goto(base + '/lernen/raid');
await page.click('a[data-cards-link]');
await page.waitForURL(/karteikarten\?kapitel=raid/);
ok('Karteikarten: Kapitel-Link wählt die Karten des Kapitels', (await page.locator('#c-lesson').inputValue()) === 'raid');

/* -------------------------------- Lernplan (v0.3) -------------------------------- */
await page.goto(base + '/lernplan');
const examDay = await page.evaluate(() => { const d = new Date(); d.setDate(d.getDate() + 70); return d.toISOString().slice(0, 10); });
await page.fill('#pl-date', examDay);
await page.click('#pl-form button[type=submit]');
const planned = Number(await text('#o-plan'));
ok(`Lernplan: Plan erstellt, ${planned} Kapitel eingeplant, Rest als „nicht eingeplant“ ausgewiesen`, planned > 30 && planned + (await page.locator('#ns-list li').count()) === 49);
ok('Lernplan: Übungsprüfungen sind eingeplant', (await page.locator('#w-list .it-simulation').count()) === 3);
await page.locator('#t-items input').first().check();
await page.reload();
ok('Lernplan: Erledigt-Markierung und Einstellungen bleiben nach dem Neuladen erhalten', (await page.locator('#t-items input').first().isChecked()) && (await page.inputValue('#pl-date')) === examDay);
await page.goto(base + '/fortschritt');
ok('Lernplan: Lernstand verweist auf den angelegten Plan', (await text('#k-plan')).includes('Lernplan bis zur Prüfung'));

/* ---------- Rechentrainer (seit v0.4) ---------- */
await page.goto(base + '/trainer');
ok('Rechentrainer: Übersicht zeigt beide Trainer', (await page.locator('[data-trainer]').count()) === 2);
await page.goto(base + '/trainer/subnetting?typ=analyse&stufe=easy');
const trSub = page.frameLocator('#trainer-frame');
await trSub.locator('#tBody .fw').first().waitFor();
const subFrame = page.frames().find((f) => f.url().includes('/trainer/app/subnetting.html'));
ok('Rechentrainer Subnetting: Vorauswahl per Adresse (IP-Analyse)', (await subFrame.evaluate(() => window.__ap1.task.type)) === 'analyse');
ok('Rechentrainer Subnetting: eingebettet ohne eigenen Kopf', !(await trSub.locator('.brand').isVisible()));
await subFrame.evaluate(() => {
  const t = window.__ap1.task;
  for (const f of t.fields) {
    const ins = document.querySelectorAll(`.fw[data-key="${f.key}"] input`);
    const v = f.kind === 'ip' ? Core.ipStr(f.expect).split('.') : [String(f.expect)];
    ins.forEach((el, i) => (el.value = v[i]));
  }
});
await trSub.locator('#btnCheck').click();
ok('Rechentrainer Subnetting: richtige Lösung erkannt', (await trSub.locator('#feedback').getAttribute('class')).includes('ok'));
const subStats = await page.evaluate(() => JSON.parse(localStorage.getItem('kompass:trainer:subnetting')));
ok('Rechentrainer Subnetting: Statistik gespeichert', subStats.answered === 1 && subStats.byType.analyse.c === 1);
await page.locator('#theme-toggle').click();
await page.waitForTimeout(200);
const themeNow = await page.evaluate(() => document.documentElement.dataset.theme);
ok('Rechentrainer: Trainer übernimmt Hell/Dunkel live', (await subFrame.evaluate(() => document.documentElement.classList.contains('dark'))) === (themeNow === 'dark'));
await page.locator('#theme-toggle').click();

await page.goto(base + '/trainer/dateneinheiten');
const un = page.frameLocator('#trainer-frame');
await un.locator('#tQuestion .qv').waitFor();
const unFrame = page.frames().find((f) => f.url().includes('/trainer/app/dateneinheiten.html'));
const unAnswer = await unFrame.evaluate(() => {
  const v = Core.parseInput(document.querySelector('#tQuestion .qv').textContent).value;
  const u = [...document.querySelectorAll('#tQuestion .qu')].map((x) => Core.BY_SYM[x.textContent]);
  const r = (v * Number(u[0].bits)) / Number(u[1].bits);
  return document.getElementById('tInstr').textContent.includes('exakte') ? r.toExponential(15) : (Math.round(r * 100) / 100).toExponential(15);
});
await un.locator('#answer').fill(unAnswer);
await un.locator('#answer').press('Enter');
ok('Rechentrainer Dateneinheiten: richtige Antwort erkannt', (await un.locator('#feedback').getAttribute('class')).includes('ok'));
await page.goto(base + '/trainer/dateneinheiten?modus=pruefung');
ok('Rechentrainer Dateneinheiten: Prüfungsmodus per Adresse', await page.frameLocator('#trainer-frame').locator('#exam').isVisible());

await page.goto(base + '/fortschritt');
ok('Lernstand: Trainer-Statistik sichtbar', (await text('#trainers')).includes('1 Aufgaben'));
const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('#export').click()]);
const exported = JSON.parse(await (await import('node:fs/promises')).readFile(await dl.path(), 'utf8'));
ok('Lernstand: Export enthält Trainer-Statistik', exported.trainers?.subnetting?.answered === 1 && exported.trainers?.dateneinheiten?.answered === 1);
await page.goto(base + '/lernen/subnetting-ipv4');
ok('Kapitel Subnetting verweist auf den Rechentrainer', (await page.locator('a[href="/trainer/subnetting"]').count()) >= 2);

/* --------------------------- Beschaffungsprozess (v0.5) --------------------------- */
await page.goto(base + '/lernen/beschaffungsprozess');
ok('Beschaffung: Kapitel mit Ablauftabelle und Wissensabfrage', (await page.locator('table').first().textContent()).includes('Auftragsbestätigung') && (await page.locator('#wissensabfrage').count()) === 1);
await page.click('.psort [data-act="check"]');
const sortBefore = await text('.psort-result');
await page.click('.psort [data-act="solve"]');
await page.click('.psort [data-act="check"]');
ok('Beschaffung: Reihenfolge-Übung erkennt falsche und richtige Reihenfolge', !sortBefore.startsWith('Alle') && (await text('.psort-result')).startsWith('Alle 10'));
await page.locator('.psort-list button[data-mv="1"]').first().click();
await page.click('.psort [data-act="check"]');
ok('Beschaffung: Verschieben per Knopf ändert die Reihenfolge', (await text('.psort-result')).startsWith('8 von 10'));

const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
let overflow = [];
for (const p of ['/', '/themen', '/lernen/subnetting-ipv4', '/lernen/firewall-und-vpn', '/training', '/fortschritt', '/ports', '/ap1/simulation/uebungspruefung-3', '/suche?q=raid', '/ap1/themen-radar', '/labor', '/labor/netzwerkfehler', '/labor/schreibtischtest', '/labor/netzplan', '/labor/hardware', '/labor/dns-dhcp', '/labor/netzwerk-konfigurieren', '/labor/ip-adressen', '/karteikarten', '/lernplan', '/trainer', '/trainer/subnetting', '/trainer/dateneinheiten', '/lernen/beschaffungsprozess']) {
  await mobile.goto(base + p);
  const w = await mobile.evaluate(() => document.documentElement.scrollWidth);
  if (w > 391) overflow.push(`${p} (${w}px)`);
}
ok(`Smartphone (390 px): kein horizontales Scrollen${overflow.length ? ' – ' + overflow.join(', ') : ''}`, overflow.length === 0);

console.log(results.join('\n'));
console.log(errors.length ? 'JS-FEHLER:\n' + errors.join('\n') : 'Keine JavaScript-Fehler in der Konsole.');
const failed = results.filter((r) => r.startsWith('FAIL')).length + errors.length;
console.log(`\n${results.length - results.filter((r) => r.startsWith('FAIL')).length} von ${results.length} Browser-Tests bestanden.`);
await browser.close();
process.exit(failed ? 1 : 0);
