import type { Chapter } from '../types';

export const hardware: Chapter[] = [
  {
    slug: 'pc-komponenten',
    topic: 'hardware',
    title: 'PC-Komponenten & Schnittstellen',
    summary: 'CPU, RAM, Mainboard, Massenspeicher und die wichtigsten Schnittstellen mit ihren Datenraten.',
    minutes: 12,
    body: `
<p>In der AP1 richtest du einen IT-Arbeitsplatz ein. Dazu musst du Komponenten nach Anforderungen auswählen und begründen können – nicht nur Namen kennen, sondern sagen, <b>wofür</b> eine Komponente wichtig ist.</p>

<h2>Die Kernkomponenten</h2>
<table>
<thead><tr><th>Komponente</th><th>Aufgabe</th><th>Wichtige Kennwerte</th></tr></thead>
<tbody>
<tr><td><b>CPU</b> (Prozessor)</td><td>führt Befehle aus</td><td>Kerne/Threads, Takt (GHz), Cache, TDP (Abwärme in W), Sockel</td></tr>
<tr><td><b>RAM</b> (Arbeitsspeicher)</td><td>flüchtiger Speicher für laufende Programme</td><td>Größe (GB), Generation (DDR4/DDR5), Takt, ECC ja/nein</td></tr>
<tr><td><b>Mainboard</b></td><td>verbindet alle Komponenten</td><td>Sockel, Chipsatz, Formfaktor (ATX, µATX, Mini-ITX), Steckplätze</td></tr>
<tr><td><b>GPU</b> (Grafik)</td><td>Bildausgabe, parallele Berechnungen</td><td>integriert (iGPU) oder dediziert, Grafikspeicher, Anschlüsse</td></tr>
<tr><td><b>Massenspeicher</b></td><td>dauerhafte Datenspeicherung</td><td>HDD/SSD, Kapazität, Schnittstelle (SATA, NVMe)</td></tr>
<tr><td><b>Netzteil</b></td><td>Stromversorgung</td><td>Leistung (W), Wirkungsgrad (80 PLUS)</td></tr>
</tbody></table>

<div class="box merke"><b>Merke</b> CPU-Sockel, Chipsatz und RAM-Generation müssen zum Mainboard passen. DDR4- und DDR5-Module sind <b>nicht</b> untereinander steckbar.</div>

<h2>ECC-RAM</h2>
<p><b>ECC</b> (Error Correction Code) erkennt und korrigiert einzelne Bitfehler im Arbeitsspeicher. Das ist wichtig für <b>Server</b> und Workstations, bei denen ein unbemerkter Fehler Daten zerstören würde. Für einen normalen Büro-PC ist ECC meist nicht nötig.</p>

<h2>Schnittstellen und Datenraten</h2>
<table>
<thead><tr><th>Schnittstelle</th><th>Max. Datenrate (brutto)</th><th>Typischer Einsatz</th></tr></thead>
<tbody>
<tr><td>USB 2.0</td><td>480 Mbit/s</td><td>Maus, Tastatur, Drucker</td></tr>
<tr><td>USB 3.2 Gen 1 (früher USB 3.0)</td><td>5 Gbit/s</td><td>USB-Sticks, externe Festplatten</td></tr>
<tr><td>USB 3.2 Gen 2</td><td>10 Gbit/s</td><td>externe SSDs</td></tr>
<tr><td>USB 3.2 Gen 2x2</td><td>20 Gbit/s</td><td>schnelle externe SSDs</td></tr>
<tr><td>USB4 / Thunderbolt 4</td><td>40 Gbit/s</td><td>Docking-Stations, Monitore</td></tr>
<tr><td>SATA III</td><td>6 Gbit/s</td><td>2,5"-SSD, HDD</td></tr>
<tr><td>PCIe 4.0 x4 (NVMe)</td><td>ca. 8 GB/s</td><td>M.2-SSD</td></tr>
</tbody></table>

<div class="box achtung"><b>Achtung</b> USB-C ist nur die <b>Steckerform</b>, nicht der Standard. Hinter einer USB-C-Buchse kann USB 2.0 genauso stecken wie USB4.</div>

<h2>Bildschirm-Anschlüsse</h2>
<ul>
<li><b>HDMI</b> – Bild + Ton, weit verbreitet (Monitore, Beamer, TV).</li>
<li><b>DisplayPort</b> – Bild + Ton, unterstützt <b>Daisy Chaining</b> (mehrere Monitore hintereinander, MST).</li>
<li><b>USB-C mit DP-Alt-Mode</b> – Bild, Daten und Strom über ein Kabel (Docking).</li>
<li><b>VGA</b> – analog, veraltet.</li>
</ul>

<h2>So begründest du eine Auswahl</h2>
<div class="box beispiel"><b>Beispiel</b> „Für den CAD-Arbeitsplatz empfehle ich 32 GB RAM, weil große Baugruppen komplett im Arbeitsspeicher gehalten werden müssen. Eine NVMe-SSD verkürzt die Ladezeiten gegenüber SATA deutlich, weil sie über PCIe angebunden ist.“</div>
<p>Formel für gute Antworten: <b>Komponente + Kennwert + Begründung aus der Anforderung</b>.</p>`,
  },
  {
    slug: 'raid-speicher',
    topic: 'hardware',
    title: 'Massenspeicher & RAID',
    summary: 'HDD vs. SSD, RAID 0/1/5/6/10 mit Kapazität und Ausfallsicherheit berechnen.',
    minutes: 12,
    body: `
<h2>HDD oder SSD?</h2>
<table>
<thead><tr><th></th><th>HDD</th><th>SSD</th></tr></thead>
<tbody>
<tr><td>Technik</td><td>Magnetscheiben, mechanisch</td><td>Flash-Speicher, keine beweglichen Teile</td></tr>
<tr><td>Zugriffszeit</td><td>einige Millisekunden</td><td>unter 0,1 ms</td></tr>
<tr><td>Preis pro TB</td><td>günstig</td><td>teurer</td></tr>
<tr><td>Stoßfest / leise</td><td>nein</td><td>ja</td></tr>
<tr><td>Typischer Einsatz</td><td>große Datenmengen, Archiv, NAS</td><td>Betriebssystem, Programme, Datenbanken</td></tr>
</tbody></table>

<h2>RAID – Redundant Array of Independent Disks</h2>
<p>RAID verbindet mehrere Festplatten zu einem logischen Laufwerk – für mehr <b>Geschwindigkeit</b>, mehr <b>Ausfallsicherheit</b> oder beides.</p>
<table>
<thead><tr><th>Level</th><th>Prinzip</th><th>Min. Platten</th><th>Nutzbare Kapazität</th><th>Darf ausfallen</th></tr></thead>
<tbody>
<tr><td><b>RAID 0</b></td><td>Striping (Daten verteilt)</td><td>2</td><td>n × K</td><td>0 Platten</td></tr>
<tr><td><b>RAID 1</b></td><td>Mirroring (Spiegelung)</td><td>2</td><td>K (eine Platte)</td><td>n − 1</td></tr>
<tr><td><b>RAID 5</b></td><td>Striping + verteilte Parität</td><td>3</td><td>(n − 1) × K</td><td>1 Platte</td></tr>
<tr><td><b>RAID 6</b></td><td>doppelte Parität</td><td>4</td><td>(n − 2) × K</td><td>2 Platten</td></tr>
<tr><td><b>RAID 10</b></td><td>Spiegel, dann Striping</td><td>4</td><td>n × K ÷ 2</td><td>1 pro Spiegelpaar</td></tr>
</tbody></table>
<p class="small muted">n = Anzahl Platten, K = Kapazität der kleinsten Platte</p>

<div class="box beispiel"><b>Beispiel</b> 5 Platten à 4 TB im RAID 5: (5 − 1) × 4 TB = <b>16 TB</b> nutzbar. Im RAID 6 wären es (5 − 2) × 4 TB = <b>12 TB</b>.</div>

<div class="box achtung"><b>Achtung</b> Bei unterschiedlich großen Platten zählt immer die <b>kleinste</b>. 3 × 2 TB + 1 × 1 TB im RAID 5 → (4 − 1) × 1 TB = 3 TB.</div>

<div class="box merke"><b>Merke</b> <b>RAID ersetzt kein Backup!</b> Löscht jemand eine Datei oder verschlüsselt Ransomware die Daten, passiert das auf allen Platten gleichzeitig. RAID schützt nur vor dem <b>Ausfall einer Festplatte</b>.</div>

<h2>Hot-Spare und Hot-Swap</h2>
<ul>
<li><b>Hot-Spare</b>: eine Reserveplatte, die bei einem Ausfall automatisch einspringt.</li>
<li><b>Hot-Swap</b>: Eine Platte kann im laufenden Betrieb getauscht werden.</li>
</ul>`,
  },
  {
    slug: 'usv-strom',
    topic: 'hardware',
    title: 'USV, Leistung & Stromkosten',
    summary: 'USV-Klassen VFD/VI/VFI, Scheinleistung VA vs. Wirkleistung W und Stromkosten berechnen.',
    minutes: 10,
    body: `
<h2>Wozu eine USV?</h2>
<p>Eine <b>unterbrechungsfreie Stromversorgung</b> überbrückt Stromausfälle mit einem Akku und schützt vor Spannungsschwankungen. Ziel: Server laufen weiter oder werden <b>kontrolliert heruntergefahren</b> (Datenverlust vermeiden).</p>

<h2>Die drei USV-Klassen (nach EN/IEC 62040-3)</h2>
<table>
<thead><tr><th>Klasse</th><th>Bauart</th><th>Eigenschaft</th><th>Einsatz</th></tr></thead>
<tbody>
<tr><td><b>VFD</b></td><td>Offline / Standby</td><td>schaltet erst bei Ausfall auf Akku um (kurze Umschaltzeit)</td><td>Einzel-PC, günstig</td></tr>
<tr><td><b>VI</b></td><td>Line-Interactive</td><td>regelt zusätzlich Spannungsschwankungen aus</td><td>kleine Server, Netzwerktechnik</td></tr>
<tr><td><b>VFI</b></td><td>Online / Doppelwandler</td><td>Verbraucher hängen immer am Wechselrichter, keine Umschaltzeit</td><td>kritische Server, Rechenzentrum</td></tr>
</tbody></table>

<h2>VA und Watt – der klassische Prüfungsfehler</h2>
<p>USVs werden mit <b>Scheinleistung S in VA</b> angegeben, Geräte verbrauchen <b>Wirkleistung P in W</b>. Der Zusammenhang ist der <b>Leistungsfaktor</b> cos φ:</p>
<div class="formel">P = S × cos φ &nbsp;&nbsp;⇔&nbsp;&nbsp; S = P ÷ cos φ</div>
<div class="box beispiel"><b>Beispiel</b> Server + Switch brauchen zusammen 900 W. Die USV hat einen Leistungsfaktor von 0,9. Benötigt: 900 W ÷ 0,9 = <b>1.000 VA</b>. Mit 20 % Reserve: 1.200 VA.</div>

<h2>Stromkosten berechnen</h2>
<div class="formel">Kosten = Leistung (kW) × Betriebsstunden (h) × Preis (€/kWh)</div>
<div class="box beispiel"><b>Beispiel</b> Ein PC braucht 120 W, läuft 8 h an 220 Arbeitstagen, 1 kWh kostet 0,30 €.<br>
0,12 kW × 8 h × 220 = 211,2 kWh → 211,2 × 0,30 € = <b>63,36 €</b> pro Jahr.</div>
<div class="box achtung"><b>Achtung</b> Erst Watt in Kilowatt umrechnen (÷ 1.000)! 120 W = 0,12 kW.</div>

<h2>Netzteil-Wirkungsgrad</h2>
<p>Der Wirkungsgrad η gibt an, wie viel der aufgenommenen Leistung beim PC ankommt. Ein Netzteil mit 90 % Wirkungsgrad, das 450 W liefert, nimmt 450 W ÷ 0,9 = <b>500 W</b> aus der Steckdose auf. Das Label <b>80 PLUS</b> (Bronze, Silber, Gold, Platinum, Titanium) steht für hohe Wirkungsgrade.</p>`,
  },
  {
    slug: 'ergonomie-green-it',
    topic: 'hardware',
    title: 'Ergonomie & Green IT',
    summary: 'Bildschirmarbeitsplatz nach Arbeitsstättenverordnung und Umweltsiegel für IT-Geräte.',
    minutes: 8,
    body: `
<h2>Der ergonomische Bildschirmarbeitsplatz</h2>
<p>Die <b>Arbeitsstättenverordnung (ArbStättV)</b> regelt in Anhang 6 die Anforderungen an Bildschirmarbeitsplätze. Ziel ist, Belastungen für Augen, Rücken und Nacken zu vermeiden.</p>
<ul>
<li><b>Bildschirm</b>: Oberkante höchstens auf Augenhöhe, Sehabstand ungefähr eine Armlänge (ca. 50–70 cm), leicht nach hinten geneigt.</li>
<li><b>Licht</b>: Bildschirm <b>seitlich zum Fenster</b> aufstellen (Blickrichtung parallel zum Fenster) – so gibt es keine Spiegelungen und keine Blendung.</li>
<li><b>Bildschirm-Eigenschaften</b>: flimmerfrei, entspiegelt, Helligkeit und Kontrast einstellbar.</li>
<li><b>Stuhl & Tisch</b>: höhenverstellbar; Unterarme liegen etwa waagerecht, Füße stehen flach auf dem Boden.</li>
<li><b>Tastatur</b>: vom Bildschirm getrennt, neigbar, mit Platz für die Handballen.</li>
<li><b>Arbeitsorganisation</b>: Bildschirmarbeit durch Pausen oder andere Tätigkeiten unterbrechen.</li>
</ul>
<div class="box merke"><b>Merke</b> Arbeitgeber müssen Beschäftigten an Bildschirmarbeitsplätzen eine <b>Angebotsvorsorge</b> beim Betriebsarzt anbieten – inklusive Untersuchung der Augen.</div>

<h2>Green IT</h2>
<p>Green IT bedeutet, IT über den ganzen Lebenszyklus umweltschonend zu nutzen: Herstellung, Betrieb und Entsorgung.</p>
<table>
<thead><tr><th>Siegel</th><th>Steht für</th></tr></thead>
<tbody>
<tr><td><b>Energy Star</b></td><td>geringer Energieverbrauch</td></tr>
<tr><td><b>Blauer Engel</b></td><td>deutsches Umweltzeichen: Energie, Schadstoffe, Recycling, Lärm</td></tr>
<tr><td><b>TCO Certified</b></td><td>Nachhaltigkeit + Ergonomie + soziale Herstellung</td></tr>
<tr><td><b>EPEAT</b></td><td>Bewertung über den gesamten Lebenszyklus (Bronze/Silber/Gold)</td></tr>
<tr><td><b>80 PLUS</b></td><td>effiziente Netzteile</td></tr>
</tbody></table>
<p>Typische Maßnahmen: Energiesparmodi, Thin Clients, Virtualisierung (weniger physische Server), Geräte länger nutzen, Altgeräte fachgerecht nach <b>ElektroG</b> entsorgen, Daten vorher sicher löschen.</p>`,
  },
];
