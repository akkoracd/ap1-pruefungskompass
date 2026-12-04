import type { Chapter } from '../types';

export const wirtschaft: Chapter[] = [
  {
    slug: 'nutzwertanalyse',
    topic: 'wirtschaft',
    title: 'Nutzwertanalyse',
    summary: 'Angebote mit gewichteten Kriterien vergleichen – Schritt für Schritt mit Rechenbeispiel.',
    minutes: 9,
    body: `
<p>Mit einer <b>Nutzwertanalyse</b> vergleichst du Alternativen, bei denen nicht nur der Preis zählt (z. B. drei Notebook-Angebote). Sie macht eine Entscheidung <b>nachvollziehbar</b>.</p>

<h2>Vorgehen</h2>
<ol>
<li><b>Kriterien</b> festlegen (Preis, Leistung, Akkulaufzeit, Service …).</li>
<li>Kriterien <b>gewichten</b> – die Gewichte ergeben zusammen <b>100 %</b>.</li>
<li>Jede Alternative je Kriterium <b>bewerten</b> (Punkte, z. B. 1–10).</li>
<li><b>Teilnutzen</b> = Gewicht × Punkte.</li>
<li><b>Nutzwert</b> = Summe der Teilnutzen. Die höchste Summe gewinnt.</li>
</ol>

<h2>Beispiel</h2>
<table>
<thead><tr><th>Kriterium</th><th>Gewicht</th><th>A: Punkte</th><th>A: gewichtet</th><th>B: Punkte</th><th>B: gewichtet</th></tr></thead>
<tbody>
<tr><td>Preis</td><td>40 %</td><td>8</td><td>3,2</td><td>6</td><td>2,4</td></tr>
<tr><td>Leistung</td><td>30 %</td><td>6</td><td>1,8</td><td>9</td><td>2,7</td></tr>
<tr><td>Akkulaufzeit</td><td>20 %</td><td>7</td><td>1,4</td><td>8</td><td>1,6</td></tr>
<tr><td>Service</td><td>10 %</td><td>5</td><td>0,5</td><td>7</td><td>0,7</td></tr>
<tr><td><b>Summe</b></td><td>100 %</td><td></td><td><b>6,9</b></td><td></td><td><b>7,4</b></td></tr>
</tbody></table>
<p>Angebot <b>B</b> hat den höheren Nutzwert, obwohl A günstiger ist.</p>

<div class="box achtung"><b>Typische Fehler</b> Gewichte ergeben nicht 100 % · Punkte nicht mit dem Gewicht multipliziert · beim Kriterium „Preis“ bekommt das <b>günstigste</b> Angebot die <b>meisten</b> Punkte (nicht umgekehrt).</div>
<div class="box merke"><b>Kritik</b> Gewichtung und Punktvergabe sind <b>subjektiv</b>. Deshalb sollten sie vorher festgelegt und begründet werden.</div>`,
  },
  {
    slug: 'kalkulation',
    topic: 'wirtschaft',
    title: 'Angebotsvergleich & Kalkulation',
    summary: 'Bezugskalkulation mit Rabatt und Skonto, Stundensatz, Amortisation und Leasing vs. Kauf.',
    minutes: 12,
    body: `
<h2>Bezugskalkulation (Angebotsvergleich)</h2>
<table>
<tbody>
<tr><td></td><td>Listeneinkaufspreis</td></tr>
<tr><td>−</td><td>Rabatt (Liefererrabatt)</td></tr>
<tr><td>=</td><td><b>Zieleinkaufspreis</b></td></tr>
<tr><td>−</td><td>Skonto (bei Zahlung innerhalb der Frist)</td></tr>
<tr><td>=</td><td><b>Bareinkaufspreis</b></td></tr>
<tr><td>+</td><td>Bezugskosten (Versand, Verpackung, Installation)</td></tr>
<tr><td>=</td><td><b>Bezugspreis (Einstandspreis)</b></td></tr>
</tbody></table>
<div class="box beispiel"><b>Beispiel</b> 10 Monitore à 250 €, 10 % Rabatt, 2 % Skonto, 30 € Versand.<br>
Listenpreis 2.500,00 € − 250,00 € Rabatt = 2.250,00 € Zieleinkaufspreis<br>
− 2 % Skonto 45,00 € = 2.205,00 € Bareinkaufspreis<br>
+ 30,00 € Versand = <b>2.235,00 € Bezugspreis</b></div>
<div class="box achtung"><b>Achtung</b> Skonto wird vom <b>Zieleinkaufspreis</b> berechnet (also nach dem Rabatt), nicht vom Listenpreis.</div>

<h2>Umsatzsteuer</h2>
<p>Regelsatz in Deutschland: <b>19 %</b>. Netto → brutto: × 1,19. Brutto → netto: ÷ 1,19. Unternehmen vergleichen Angebote meist <b>netto</b>, weil sie die Vorsteuer zurückbekommen.</p>

<h2>Stundensatz</h2>
<div class="formel">Stundensatz = Kosten pro Jahr ÷ produktive Stunden pro Jahr</div>
<div class="box beispiel"><b>Beispiel</b> Ein Techniker kostet inkl. Nebenkosten 62.400 € im Jahr und arbeitet 1.560 produktive Stunden. 62.400 € ÷ 1.560 h = <b>40 €/h</b> (Selbstkosten). Mit Gewinnzuschlag wird daraus der Verrechnungssatz.</div>

<h2>Amortisation</h2>
<div class="formel">Amortisationsdauer = Investition ÷ jährliche Einsparung (bzw. Rückfluss)</div>
<p>Beispiel: Neue Server für 18.000 € sparen jährlich 6.000 € Strom und Wartung → Amortisation nach <b>3 Jahren</b>.</p>

<h2>Kauf, Miete oder Leasing?</h2>
<table>
<thead><tr><th></th><th>Kauf</th><th>Leasing</th></tr></thead>
<tbody>
<tr><td>Kapital</td><td>hohe Anfangsinvestition</td><td>gleichmäßige monatliche Raten, Liquidität bleibt</td></tr>
<tr><td>Eigentum</td><td>beim Unternehmen</td><td>beim Leasinggeber</td></tr>
<tr><td>Technik</td><td>veraltet im Bestand</td><td>regelmäßiger Austausch möglich</td></tr>
<tr><td>Gesamtkosten</td><td>meist günstiger</td><td>meist teurer (Zinsen, Gebühren)</td></tr>
</tbody></table>`,
  },
  {
    slug: 'netzplan',
    topic: 'wirtschaft',
    title: 'Projektmanagement & Netzplan',
    summary: 'Projektphasen, magisches Dreieck und Netzplan mit FAZ, FEZ, SAZ, SEZ, Puffer und kritischem Pfad.',
    minutes: 14,
    body: `
<h2>Was ist ein Projekt?</h2>
<p>Ein Projekt ist ein <b>einmaliges</b> Vorhaben mit klarem <b>Ziel</b>, festem <b>Anfang und Ende</b>, begrenzten <b>Ressourcen</b> und eigener Organisation. Das <b>magische Dreieck</b> zeigt den Zielkonflikt zwischen <b>Zeit, Kosten und Qualität</b> (Leistung).</p>
<p>Typische Phasen: Initialisierung → Definition (Lastenheft/Pflichtenheft) → Planung → Durchführung → Abschluss.</p>
<div class="box merke"><b>Lastenheft vs. Pflichtenheft</b> Das <b>Lastenheft</b> schreibt der <b>Auftraggeber</b>: <i>Was</i> soll erreicht werden? Das <b>Pflichtenheft</b> schreibt der <b>Auftragnehmer</b>: <i>Wie</i> wird es umgesetzt?</div>

<h2>Netzplan (Vorgangsknoten)</h2>
<p>Jeder Vorgang ist ein Knoten mit <b>Dauer (D)</b> und vier Zeitpunkten:</p>
<table>
<thead><tr><th>Wert</th><th>Bedeutung</th><th>Berechnung</th></tr></thead>
<tbody>
<tr><td><b>FAZ</b></td><td>frühester Anfangszeitpunkt</td><td>größter FEZ aller Vorgänger (Start: 0)</td></tr>
<tr><td><b>FEZ</b></td><td>frühester Endzeitpunkt</td><td>FAZ + D</td></tr>
<tr><td><b>SEZ</b></td><td>spätester Endzeitpunkt</td><td>kleinster SAZ aller Nachfolger (Ende: SEZ = FEZ)</td></tr>
<tr><td><b>SAZ</b></td><td>spätester Anfangszeitpunkt</td><td>SEZ − D</td></tr>
<tr><td><b>GP</b></td><td>Gesamtpuffer</td><td>SAZ − FAZ (= SEZ − FEZ)</td></tr>
<tr><td><b>FP</b></td><td>freier Puffer</td><td>kleinster FAZ der Nachfolger − FEZ</td></tr>
</tbody></table>
<p><b>Vorwärtsrechnung</b> (FAZ, FEZ) von links nach rechts, dann <b>Rückwärtsrechnung</b> (SEZ, SAZ) von rechts nach links.</p>

<h2>Beispiel</h2>
<table>
<thead><tr><th>Vorgang</th><th>Dauer (Tage)</th><th>Vorgänger</th><th>FAZ</th><th>FEZ</th><th>SAZ</th><th>SEZ</th><th>GP</th></tr></thead>
<tbody>
<tr><td>A Bedarf analysieren</td><td>2</td><td>–</td><td>0</td><td>2</td><td>0</td><td>2</td><td>0</td></tr>
<tr><td>B Hardware bestellen</td><td>5</td><td>A</td><td>2</td><td>7</td><td>2</td><td>7</td><td>0</td></tr>
<tr><td>C Image erstellen</td><td>3</td><td>A</td><td>2</td><td>5</td><td>4</td><td>7</td><td>2</td></tr>
<tr><td>D Rollout</td><td>4</td><td>B, C</td><td>7</td><td>11</td><td>7</td><td>11</td><td>0</td></tr>
</tbody></table>
<p>Der <b>kritische Pfad</b> besteht aus allen Vorgängen mit Gesamtpuffer 0: <b>A → B → D</b>, Projektdauer <b>11 Tage</b>. Verzögert sich ein kritischer Vorgang, verschiebt sich das ganze Projekt. Vorgang C darf sich um bis zu 2 Tage verzögern.</p>
<div class="box achtung"><b>Typische Fehler</b> Bei mehreren Vorgängern den <b>größten</b> FEZ nehmen (Vorwärts) bzw. bei mehreren Nachfolgern den <b>kleinsten</b> SAZ (Rückwärts).</div>

<h2>Weitere Werkzeuge</h2>
<ul>
<li><b>Gantt-Diagramm</b>: Balken auf einer Zeitachse – zeigt Dauer und Reihenfolge.</li>
<li><b>Meilenstein</b>: wichtiges Zwischenergebnis (Dauer 0).</li>
<li><b>Projektstrukturplan (PSP)</b>: zerlegt das Projekt in Teilaufgaben und Arbeitspakete.</li>
<li><b>Agil (Scrum)</b>: kurze Sprints, Rollen Product Owner, Scrum Master, Entwicklerteam; Artefakte Product Backlog, Sprint Backlog, Inkrement.</li>
</ul>`,
  },
];
