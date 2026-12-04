import type { Chapter } from '../types';

export const software: Chapter[] = [
  {
    slug: 'schreibtischtest',
    topic: 'software',
    title: 'Pseudocode, Struktogramm & Schreibtischtest',
    summary: 'Kontrollstrukturen lesen und einen Algorithmus Schritt für Schritt per Wertetabelle prüfen.',
    minutes: 13,
    body: `
<h2>Kontrollstrukturen</h2>
<table>
<thead><tr><th>Struktur</th><th>Pseudocode</th><th>Bedeutung</th></tr></thead>
<tbody>
<tr><td>Sequenz</td><td><code>a ← 5</code></td><td>Anweisungen nacheinander</td></tr>
<tr><td>Verzweigung</td><td><code>WENN x &gt; 0 DANN … SONST … ENDE WENN</code></td><td>abhängig von einer Bedingung</td></tr>
<tr><td>Kopfgesteuerte Schleife</td><td><code>SOLANGE i &lt; 10 … ENDE SOLANGE</code></td><td>prüft <b>vor</b> jedem Durchlauf – evtl. 0 Durchläufe</td></tr>
<tr><td>Fußgesteuerte Schleife</td><td><code>WIEDERHOLE … BIS i ≥ 10</code></td><td>prüft <b>nach</b> dem Durchlauf – mindestens 1 Durchlauf</td></tr>
<tr><td>Zählschleife</td><td><code>FÜR i ← 1 BIS 5 … ENDE FÜR</code></td><td>feste Anzahl Durchläufe</td></tr>
</tbody></table>

<h2>Struktogramm (Nassi-Shneiderman)</h2>
<p>Ein Struktogramm stellt dieselben Strukturen als Blöcke dar: Rechteck = Anweisung, Dreieck mit „ja/nein“ = Verzweigung, Block mit Balken links oben = kopfgesteuerte Schleife, Balken unten = fußgesteuerte Schleife. Es gibt <b>keine Pfeile und kein GOTO</b>.</p>

<h2>Der Schreibtischtest</h2>
<p>Beim Schreibtischtest führst du einen Algorithmus „von Hand“ aus und trägst nach jedem Schritt alle Variablen in eine <b>Wertetabelle</b> ein. So findest du das Ergebnis – oder einen Fehler.</p>
<pre><code>summe ← 0
i ← 1
SOLANGE i ≤ 4
    WENN i MOD 2 = 0 DANN
        summe ← summe + i
    ENDE WENN
    i ← i + 1
ENDE SOLANGE
AUSGABE summe</code></pre>
<table>
<thead><tr><th>Durchlauf</th><th>i (vorher)</th><th>i MOD 2 = 0?</th><th>summe</th><th>i (nachher)</th></tr></thead>
<tbody>
<tr><td>1</td><td>1</td><td>nein</td><td>0</td><td>2</td></tr>
<tr><td>2</td><td>2</td><td>ja</td><td>2</td><td>3</td></tr>
<tr><td>3</td><td>3</td><td>nein</td><td>2</td><td>4</td></tr>
<tr><td>4</td><td>4</td><td>ja</td><td>6</td><td>5</td></tr>
</tbody></table>
<p>Danach ist i = 5, die Bedingung i ≤ 4 ist falsch → Ausgabe <b>6</b> (Summe der geraden Zahlen 2 + 4).</p>
<div class="box merke"><b>Tipps</b> Jede Variable bekommt eine eigene Spalte · Bedingungen als eigene Spalte notieren · genau auf ≤ / &lt; achten (häufigster Fehler: ein Durchlauf zu viel oder zu wenig) · <b>MOD</b> = Rest der Division (7 MOD 3 = 1), <b>DIV</b> = ganzzahlige Division (7 DIV 3 = 2).</div>

<h2>Arrays</h2>
<p>In Prüfungsaufgaben beginnen Arrays oft bei Index <b>0</b> – lies genau, was angegeben ist. Ein Array mit 5 Elementen hat dann die Indizes 0 bis 4.</p>`,
  },
  {
    slug: 'erm-sql',
    topic: 'software',
    title: 'ERM & SQL-Grundlagen',
    summary: 'Entitäten, Beziehungen und Kardinalitäten modellieren, Schlüssel verstehen und einfache SQL-Abfragen schreiben.',
    minutes: 14,
    body: `
<h2>Entity-Relationship-Modell (ERM)</h2>
<ul>
<li><b>Entität / Entitätstyp</b>: ein Objekt der realen Welt, z. B. <i>Mitarbeiter</i>, <i>Gerät</i> (Rechteck).</li>
<li><b>Attribut</b>: Eigenschaft, z. B. <i>Name</i>, <i>Seriennummer</i> (Oval). Das Schlüsselattribut wird unterstrichen.</li>
<li><b>Beziehung</b>: Verbindung zwischen Entitäten, z. B. <i>nutzt</i> (Raute).</li>
</ul>

<h2>Kardinalitäten</h2>
<table>
<thead><tr><th>Art</th><th>Beispiel</th><th>Umsetzung in Tabellen</th></tr></thead>
<tbody>
<tr><td><b>1:1</b></td><td>Mitarbeiter – Parkplatz</td><td>Fremdschlüssel in einer der beiden Tabellen</td></tr>
<tr><td><b>1:n</b></td><td>Abteilung – Mitarbeiter</td><td>Fremdschlüssel auf der <b>n-Seite</b> (Mitarbeiter.AbteilungID)</td></tr>
<tr><td><b>n:m</b></td><td>Mitarbeiter – Projekt</td><td>eigene <b>Zwischentabelle</b> mit beiden Fremdschlüsseln</td></tr>
</tbody></table>

<h2>Schlüssel</h2>
<ul>
<li><b>Primärschlüssel (PK)</b>: identifiziert jeden Datensatz eindeutig, darf nicht leer sein.</li>
<li><b>Fremdschlüssel (FK)</b>: verweist auf den Primärschlüssel einer anderen Tabelle – so entstehen Beziehungen. <b>Referenzielle Integrität</b>: Ein FK darf nur auf existierende Datensätze zeigen.</li>
</ul>

<h2>SQL – Daten abfragen</h2>
<pre><code>SELECT m.Name, a.Bezeichnung
FROM Mitarbeiter m
JOIN Abteilung a ON m.AbteilungID = a.AbteilungID
WHERE a.Bezeichnung = 'IT'
ORDER BY m.Name;</code></pre>
<table>
<thead><tr><th>Befehl</th><th>Zweck</th></tr></thead>
<tbody>
<tr><td><code>SELECT … FROM …</code></td><td>Spalten aus Tabellen auswählen</td></tr>
<tr><td><code>WHERE</code></td><td>Zeilen filtern (=, &lt;&gt;, &lt;, LIKE 'M%', BETWEEN, IN, IS NULL)</td></tr>
<tr><td><code>JOIN … ON</code></td><td>Tabellen über Schlüssel verbinden (INNER JOIN = nur passende Zeilen)</td></tr>
<tr><td><code>GROUP BY</code></td><td>gruppieren für COUNT, SUM, AVG, MIN, MAX</td></tr>
<tr><td><code>HAVING</code></td><td>Gruppen filtern (nach GROUP BY)</td></tr>
<tr><td><code>ORDER BY … ASC/DESC</code></td><td>sortieren</td></tr>
</tbody></table>
<pre><code>SELECT AbteilungID, COUNT(*) AS Anzahl
FROM Mitarbeiter
GROUP BY AbteilungID
HAVING COUNT(*) &gt; 5;</code></pre>
<div class="box merke"><b>WHERE vs. HAVING</b> WHERE filtert <b>einzelne Zeilen vor</b> dem Gruppieren, HAVING filtert <b>Gruppen nach</b> dem Gruppieren.</div>

<h2>SQL – Daten ändern</h2>
<pre><code>INSERT INTO Geraet (Seriennr, Typ) VALUES ('SN123', 'Notebook');
UPDATE Geraet SET Typ = 'Tablet' WHERE Seriennr = 'SN123';
DELETE FROM Geraet WHERE Seriennr = 'SN123';</code></pre>
<div class="box achtung"><b>Achtung</b> UPDATE oder DELETE <b>ohne WHERE</b> ändert bzw. löscht <b>alle</b> Zeilen der Tabelle!</div>`,
  },
  {
    slug: 'betriebssysteme-virtualisierung',
    topic: 'software',
    title: 'Betriebssysteme, Lizenzen & Virtualisierung',
    summary: 'Hypervisor Typ 1/2, Container, Cloud-Modelle IaaS/PaaS/SaaS und Lizenzarten.',
    minutes: 10,
    body: `
<h2>Virtualisierung</h2>
<table>
<thead><tr><th></th><th>Typ-1-Hypervisor (Bare Metal)</th><th>Typ-2-Hypervisor (Hosted)</th></tr></thead>
<tbody>
<tr><td>Läuft auf</td><td>direkt auf der Hardware</td><td>auf einem Betriebssystem</td></tr>
<tr><td>Einsatz</td><td>Server, Rechenzentrum</td><td>Testumgebung am Arbeitsplatz</td></tr>
<tr><td>Beispiele</td><td>VMware ESXi, Microsoft Hyper-V, Proxmox VE</td><td>VirtualBox, VMware Workstation</td></tr>
</tbody></table>
<p><b>Vorteile</b>: bessere Hardware-Auslastung, weniger Strom und Platz, Snapshots, schnelle Bereitstellung, Hochverfügbarkeit durch Live-Migration.</p>
<p><b>Container</b> (z. B. Docker) teilen sich den Kernel des Host-Betriebssystems. Sie sind leichter und starten schneller als virtuelle Maschinen, sind aber weniger stark voneinander isoliert.</p>

<h2>Cloud-Servicemodelle</h2>
<table>
<thead><tr><th>Modell</th><th>Der Anbieter stellt bereit</th><th>Beispiel</th></tr></thead>
<tbody>
<tr><td><b>IaaS</b></td><td>Infrastruktur: VMs, Speicher, Netz</td><td>virtueller Server mieten</td></tr>
<tr><td><b>PaaS</b></td><td>zusätzlich Plattform: Laufzeit, Datenbank</td><td>App-Hosting-Plattform</td></tr>
<tr><td><b>SaaS</b></td><td>fertige Anwendung</td><td>Webmail, Office im Browser</td></tr>
</tbody></table>
<p>Bereitstellungsmodelle: <b>Public</b>, <b>Private</b>, <b>Hybrid</b> und <b>Community Cloud</b>.</p>

<h2>Softwarelizenzen</h2>
<ul>
<li><b>Proprietär</b>: Nutzung nach Lizenzvertrag (EULA), Quellcode nicht offen.</li>
<li><b>Open Source</b>: Quellcode offen. <b>Copyleft</b> (z. B. GPL): Änderungen müssen unter derselben Lizenz weitergegeben werden. Freizügige Lizenzen (MIT, Apache) erlauben auch die Verwendung in proprietärer Software.</li>
<li><b>Freeware</b>: kostenlos, aber nicht unbedingt offen. <b>Shareware</b>: kostenlos testen, danach bezahlen.</li>
<li>Lizenzmodelle: pro Gerät, pro Nutzer, pro Kern, <b>Abonnement</b> (Subscription), Volumenlizenz.</li>
</ul>

<h2>Betriebssystem-Aufgaben</h2>
<p>Prozess- und Speicherverwaltung, Dateisystem, Geräteverwaltung (Treiber), Benutzer- und Rechteverwaltung, Benutzeroberfläche. Gängige Dateisysteme: <b>NTFS</b> (Windows, Rechte, Journaling), <b>ext4</b> (Linux), <b>FAT32</b> (max. 4 GiB pro Datei), <b>exFAT</b> (USB-Sticks, große Dateien).</p>`,
  },
];
