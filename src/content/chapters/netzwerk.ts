import type { Chapter } from '../types';

export const netzwerk: Chapter[] = [
  {
    slug: 'osi-protokolle',
    topic: 'netzwerk',
    title: 'OSI-Modell, TCP/IP & Ports',
    summary: 'Die 7 Schichten, Geräte je Schicht, TCP vs. UDP und die Ports, die du auswendig kennen solltest.',
    minutes: 12,
    body: `
<h2>Das OSI-Modell</h2>
<table>
<thead><tr><th>Nr.</th><th>Schicht</th><th>Aufgabe</th><th>Beispiele / Geräte</th></tr></thead>
<tbody>
<tr><td>7</td><td>Anwendung (Application)</td><td>Dienste für Anwendungen</td><td>HTTP, DNS, SMTP</td></tr>
<tr><td>6</td><td>Darstellung (Presentation)</td><td>Format, Verschlüsselung</td><td>TLS-Verschlüsselung, Zeichensätze</td></tr>
<tr><td>5</td><td>Sitzung (Session)</td><td>Verbindung steuern</td><td>Sitzungsaufbau</td></tr>
<tr><td>4</td><td>Transport</td><td>Ende-zu-Ende, Ports</td><td>TCP, UDP</td></tr>
<tr><td>3</td><td>Vermittlung (Network)</td><td>logische Adressen, Routing</td><td>IP, ICMP – <b>Router</b>, Layer-3-Switch</td></tr>
<tr><td>2</td><td>Sicherung (Data Link)</td><td>MAC-Adressen, Rahmen</td><td>Ethernet, WLAN – <b>Switch</b>, Bridge</td></tr>
<tr><td>1</td><td>Bitübertragung (Physical)</td><td>Signale, Kabel</td><td>Kabel, <b>Hub</b>, Repeater</td></tr>
</tbody></table>
<div class="box merke"><b>Eselsbrücke</b> von unten nach oben: <b>P</b>lease <b>D</b>o <b>N</b>ot <b>T</b>hrow <b>S</b>ausage <b>P</b>izza <b>A</b>way.</div>

<h2>TCP/IP-Modell (4 Schichten)</h2>
<p>Anwendung (OSI 5–7) · Transport (4) · Internet (3) · Netzzugang (1–2).</p>

<h2>TCP oder UDP?</h2>
<table>
<thead><tr><th></th><th>TCP</th><th>UDP</th></tr></thead>
<tbody>
<tr><td>Verbindung</td><td>verbindungsorientiert (3-Way-Handshake: SYN, SYN-ACK, ACK)</td><td>verbindungslos</td></tr>
<tr><td>Zuverlässigkeit</td><td>Bestätigungen, Reihenfolge, Neuübertragung</td><td>keine Garantie</td></tr>
<tr><td>Tempo / Overhead</td><td>mehr Overhead</td><td>schnell, wenig Overhead</td></tr>
<tr><td>Einsatz</td><td>Web, E-Mail, Dateiübertragung</td><td>VoIP, Streaming, DNS-Abfragen, DHCP</td></tr>
</tbody></table>

<h2>Wichtige Ports</h2>
<table>
<thead><tr><th>Dienst</th><th>Port</th><th>Dienst</th><th>Port</th></tr></thead>
<tbody>
<tr><td>FTP</td><td>20/21</td><td>HTTP</td><td>80</td></tr>
<tr><td>SSH / SFTP</td><td>22</td><td>HTTPS</td><td>443</td></tr>
<tr><td>Telnet</td><td>23</td><td>POP3 / POP3S</td><td>110 / 995</td></tr>
<tr><td>SMTP</td><td>25 (Submission 587)</td><td>IMAP / IMAPS</td><td>143 / 993</td></tr>
<tr><td>DNS</td><td>53</td><td>NTP</td><td>123</td></tr>
<tr><td>DHCP</td><td>67 (Server) / 68 (Client)</td><td>SNMP</td><td>161</td></tr>
<tr><td>LDAP / LDAPS</td><td>389 / 636</td><td>RDP</td><td>3389</td></tr>
</tbody></table>
<div class="box achtung"><b>Achtung</b> Telnet und FTP übertragen Passwörter im <b>Klartext</b>. Sichere Alternativen: SSH und SFTP/FTPS.</div>

<h2>DHCP in 4 Schritten (DORA)</h2>
<p><b>D</b>iscover (Client sucht Server, Broadcast) → <b>O</b>ffer (Server bietet IP an) → <b>R</b>equest (Client fragt die IP an) → <b>A</b>cknowledge (Server bestätigt).</p>`,
  },
  {
    slug: 'ipv4-subnetting',
    topic: 'netzwerk',
    title: 'IPv4 & Subnetting',
    summary: 'Netz-ID, Broadcast, Hosts, CIDR und VLSM sicher berechnen – mit Trainer.',
    minutes: 15,
    trainer: 'subnetting',
    body: `
<h2>Aufbau einer IPv4-Adresse</h2>
<p>32 Bit, geschrieben als 4 Oktette in Dezimalschreibweise: <code>192.168.10.37</code>. Die <b>Subnetzmaske</b> trennt den Netzanteil (Einsen) vom Hostanteil (Nullen). <b>CIDR</b>-Schreibweise: <code>/24</code> = 24 Einsen = 255.255.255.0.</p>

<h2>Private Adressbereiche (RFC 1918) und Sonderadressen</h2>
<table>
<thead><tr><th>Bereich</th><th>Netz</th></tr></thead>
<tbody>
<tr><td>10.0.0.0 – 10.255.255.255</td><td>10.0.0.0/8</td></tr>
<tr><td>172.16.0.0 – 172.31.255.255</td><td>172.16.0.0/12</td></tr>
<tr><td>192.168.0.0 – 192.168.255.255</td><td>192.168.0.0/16</td></tr>
<tr><td>Loopback</td><td>127.0.0.0/8 (meist 127.0.0.1)</td></tr>
<tr><td>APIPA (kein DHCP erreichbar)</td><td>169.254.0.0/16</td></tr>
</tbody></table>

<h2>Die Formeln</h2>
<div class="formel">Adressen je Netz = 2<sup>(32 − Präfix)</sup> &nbsp;·&nbsp; nutzbare Hosts = 2<sup>(32 − Präfix)</sup> − 2</div>
<p>Minus 2, weil die <b>Netz-ID</b> (erste Adresse) und die <b>Broadcast-Adresse</b> (letzte Adresse) nicht an Hosts vergeben werden.</p>

<h2>Der schnelle Rechenweg mit der Schrittweite</h2>
<ol>
<li>Oktett finden, in dem die Maske endet (/17–/24 → 3. Oktett).</li>
<li><b>Schrittweite = 256 − Maskenwert</b> in diesem Oktett.</li>
<li>Netz-ID = größtes Vielfaches der Schrittweite ≤ IP-Oktett, Oktette danach = 0.</li>
<li>Broadcast = nächste Netz-ID − 1, Oktette danach = 255.</li>
</ol>
<div class="box beispiel"><b>Beispiel</b> 172.16.77.200/20<br>
Maske: 255.255.<b>240</b>.0 → Schrittweite 256 − 240 = <b>16</b> im 3. Oktett.<br>
Vielfache von 16: … 64, <b>64</b> ≤ 77 &lt; 80 → Netz-ID <b>172.16.64.0</b><br>
Broadcast: 80 − 1 = 79 → <b>172.16.79.255</b><br>
Hosts: 2<sup>12</sup> − 2 = <b>4.094</b></div>

<h2>Netz in Subnetze teilen</h2>
<p>Für <b>n</b> Subnetze brauchst du so viele Bits b, dass 2<sup>b</sup> ≥ n. Diese Bits werden ans Präfix angehängt.</p>
<div class="box beispiel"><b>Beispiel</b> 192.168.5.0/24 in 6 Subnetze: 2³ = 8 ≥ 6 → 3 Bits → <b>/27</b>, 8 Subnetze à 30 Hosts.</div>

<h2>VLSM – Netze mit passender Größe</h2>
<ol>
<li>Hosts + 2 rechnen.</li>
<li>Nächste Zweierpotenz ≥ Ergebnis = Blockgröße → Präfix.</li>
<li><b>Größtes Netz zuerst</b> vergeben.</li>
<li>Nächstes Netz beginnt direkt nach dem Broadcast des vorigen.</li>
</ol>
<div class="box achtung"><b>Typischer Fehler</b> Bei 62 Hosts reicht /26 (62 nutzbar). Bei <b>63 Hosts</b> braucht man schon /25 – rechne immer Hosts + 2!</div>`,
  },
  {
    slug: 'ipv6',
    topic: 'netzwerk',
    title: 'IPv6',
    summary: 'Schreibweise kürzen, Adresstypen erkennen, /64-Netze und SLAAC.',
    minutes: 10,
    body: `
<h2>Aufbau</h2>
<p>IPv6-Adressen sind <b>128 Bit</b> lang und werden als 8 Blöcke zu je 4 Hexadezimalziffern (16 Bit) geschrieben:</p>
<div class="formel">2001:0db8:0000:0000:0000:ff00:0042:8329</div>

<h2>Kürzungsregeln</h2>
<ol>
<li><b>Führende Nullen</b> in jedem Block dürfen weg: <code>0db8</code> → <code>db8</code>, <code>0042</code> → <code>42</code>.</li>
<li><b>Einmal</b> pro Adresse dürfen aufeinanderfolgende Null-Blöcke durch <code>::</code> ersetzt werden.</li>
</ol>
<div class="box beispiel"><b>Beispiel</b> 2001:0db8:0000:0000:0000:ff00:0042:8329 → <b>2001:db8::ff00:42:8329</b></div>
<div class="box achtung"><b>Achtung</b> <code>::</code> darf nur <b>einmal</b> vorkommen – sonst weiß niemand, wie viele Nullblöcke wo fehlen. Nullen am <b>Ende</b> eines Blocks bleiben stehen (<code>ff00</code> bleibt <code>ff00</code>).</div>

<h2>Adresstypen</h2>
<table>
<thead><tr><th>Typ</th><th>Präfix</th><th>Bedeutung</th></tr></thead>
<tbody>
<tr><td>Global Unicast (GUA)</td><td>2000::/3</td><td>weltweit routbar (beginnt mit 2 oder 3)</td></tr>
<tr><td>Unique Local (ULA)</td><td>fc00::/7 (genutzt: fd00::/8)</td><td>privat, ähnlich 192.168.x.x</td></tr>
<tr><td>Link-Local</td><td>fe80::/10</td><td>nur im eigenen Netzsegment, jede Schnittstelle hat eine</td></tr>
<tr><td>Multicast</td><td>ff00::/8</td><td>an eine Gruppe (IPv6 kennt <b>keinen Broadcast</b>)</td></tr>
<tr><td>Loopback</td><td>::1/128</td><td>entspricht 127.0.0.1</td></tr>
</tbody></table>

<h2>Netze und Adressvergabe</h2>
<ul>
<li>Ein LAN-Subnetz ist in der Regel ein <b>/64</b>: 64 Bit Präfix + 64 Bit Interface-ID.</li>
<li><b>SLAAC</b> (Stateless Address Autoconfiguration): Der Host bildet seine Adresse selbst aus dem Präfix, das der Router im <b>Router Advertisement</b> sendet.</li>
<li><b>DHCPv6</b> kann Adressen zentral vergeben (stateful) oder nur Zusatzinfos wie DNS liefern.</li>
<li>Die Interface-ID kann per <b>EUI-64</b> aus der MAC-Adresse gebildet werden (FF:FE in der Mitte einfügen, 7. Bit umdrehen) – oder zufällig (Privacy Extensions).</li>
</ul>

<h2>Subnetze aus einem Präfix</h2>
<div class="box beispiel"><b>Beispiel</b> Ein Unternehmen erhält 2001:db8:abcd::/48. Bis /64 bleiben 64 − 48 = <b>16 Bit</b> → 2<sup>16</sup> = <b>65.536</b> mögliche /64-Subnetze.</div>`,
  },
  {
    slug: 'dateneinheiten',
    topic: 'netzwerk',
    title: 'Dateneinheiten & Übertragungszeit',
    summary: 'kB vs. KiB, bit vs. Byte und wie lange eine Übertragung dauert – mit Trainer.',
    minutes: 10,
    trainer: 'dateneinheiten',
    body: `
<h2>Dezimal (SI) und binär (IEC)</h2>
<table>
<thead><tr><th>Dezimal (Faktor 1.000)</th><th>Binär (Faktor 1.024)</th></tr></thead>
<tbody>
<tr><td>1 kB = 1.000 Byte</td><td>1 KiB = 1.024 Byte</td></tr>
<tr><td>1 MB = 1.000² Byte = 10⁶</td><td>1 MiB = 1.024² Byte = 2²⁰</td></tr>
<tr><td>1 GB = 10⁹ Byte</td><td>1 GiB = 2³⁰ Byte</td></tr>
<tr><td>1 TB = 10¹² Byte</td><td>1 TiB = 2⁴⁰ Byte</td></tr>
</tbody></table>
<div class="box merke"><b>Merke</b> Das <b>i</b> (Ki, Mi, Gi, Ti) steht für binär = 1.024. Und: <b>1 Byte = 8 bit</b>. Kleines b = bit, großes B = Byte.</div>

<h2>Warum zeigt Windows weniger an?</h2>
<p>Festplattenhersteller rechnen dezimal (1 TB = 10¹² Byte). Windows rechnet binär, schreibt aber „GB“. Deshalb erscheint eine 1-TB-Platte als ca. <b>931 GB</b> (eigentlich 931 GiB): 10¹² ÷ 2³⁰ ≈ 931,3.</p>

<h2>Goldene Regel zum Umrechnen</h2>
<div class="formel">runter zur Basis (bit/Byte) → ggf. × 8 oder ÷ 8 → hoch zur Zieleinheit</div>

<h2>Übertragungszeit</h2>
<div class="formel">Zeit (s) = Datenmenge (bit) ÷ Datenrate (bit/s)</div>
<p>Datenraten von Leitungen sind <b>immer dezimal und in bit/s</b> angegeben (100 Mbit/s = 100.000.000 bit/s).</p>
<div class="box beispiel"><b>Beispiel</b> Eine Datei mit 2 GiB soll über eine 100-Mbit/s-Leitung übertragen werden.<br>
2 GiB = 2 × 2³⁰ Byte = 2.147.483.648 Byte × 8 = 17.179.869.184 bit<br>
17.179.869.184 bit ÷ 100.000.000 bit/s ≈ <b>171,8 s ≈ 2 min 52 s</b></div>
<div class="box achtung"><b>Typische Fehler</b> Faktor 8 vergessen · Datenmenge binär, Leitung dezimal nicht beachtet · Sekunden nicht in Minuten umgerechnet.</div>

<h2>Speicherbedarf von Bildern</h2>
<div class="formel">Breite × Höhe × Farbtiefe (bit) ÷ 8 = Byte</div>
<p>Ein Bild mit 1920 × 1080 Pixeln und 24 bit Farbtiefe: 1920 × 1080 × 24 ÷ 8 = 6.220.800 Byte ≈ <b>5,93 MiB</b> (unkomprimiert).</p>`,
  },
  {
    slug: 'netzwerkkomponenten',
    topic: 'netzwerk',
    title: 'Netzwerkgeräte, VLAN, PoE & WLAN',
    summary: 'Switch vs. Router, VLANs, Power over Ethernet und WLAN-Standards mit Verschlüsselung.',
    minutes: 11,
    body: `
<h2>Geräte im Netzwerk</h2>
<table>
<thead><tr><th>Gerät</th><th>OSI</th><th>Arbeitet mit</th><th>Aufgabe</th></tr></thead>
<tbody>
<tr><td>Hub</td><td>1</td><td>Signalen</td><td>verteilt alles an alle Ports (veraltet)</td></tr>
<tr><td>Switch</td><td>2</td><td>MAC-Adressen</td><td>leitet Rahmen gezielt an den richtigen Port (MAC-Tabelle)</td></tr>
<tr><td>Router</td><td>3</td><td>IP-Adressen</td><td>verbindet verschiedene Netze, wählt den Weg</td></tr>
<tr><td>Access Point</td><td>2</td><td>MAC-Adressen</td><td>bindet WLAN-Geräte ins LAN ein</td></tr>
<tr><td>Firewall</td><td>3–7</td><td>Regeln</td><td>filtert Datenverkehr</td></tr>
</tbody></table>

<h2>VLAN (IEEE 802.1Q)</h2>
<p>Ein <b>VLAN</b> teilt einen physischen Switch in mehrere logische Netze. Geräte in verschiedenen VLANs können nur über einen <b>Router oder Layer-3-Switch</b> miteinander sprechen.</p>
<ul>
<li><b>Access-Port (untagged)</b>: gehört zu genau einem VLAN – hier hängt z. B. ein PC.</li>
<li><b>Trunk-Port (tagged)</b>: transportiert mehrere VLANs, z. B. zwischen zwei Switches. Jeder Rahmen trägt ein VLAN-Tag.</li>
</ul>
<p><b>Vorteile</b>: mehr Sicherheit (Abteilungen getrennt), kleinere Broadcast-Domänen, flexible Zuordnung ohne neue Kabel.</p>

<h2>Power over Ethernet (PoE)</h2>
<table>
<thead><tr><th>Standard</th><th>Name</th><th>Leistung am Switch-Port (PSE)</th></tr></thead>
<tbody>
<tr><td>IEEE 802.3af</td><td>PoE</td><td>15,4 W</td></tr>
<tr><td>IEEE 802.3at</td><td>PoE+</td><td>30 W</td></tr>
<tr><td>IEEE 802.3bt</td><td>PoE++ (Typ 3 / Typ 4)</td><td>60 W / 90 W</td></tr>
</tbody></table>
<p>Typische Geräte: Access Points, IP-Telefone, Überwachungskameras. Wichtig ist das <b>PoE-Budget</b> des Switches (Summe aller Ports).</p>
<div class="box beispiel"><b>Beispiel</b> 10 IP-Telefone à 6 W + 4 Access Points à 20 W = 60 W + 80 W = <b>140 W</b>. Ein Switch mit 120 W PoE-Budget reicht nicht.</div>

<h2>WLAN-Standards</h2>
<table>
<thead><tr><th>Name</th><th>IEEE</th><th>Frequenzen</th></tr></thead>
<tbody>
<tr><td>Wi-Fi 4</td><td>802.11n</td><td>2,4 und 5 GHz</td></tr>
<tr><td>Wi-Fi 5</td><td>802.11ac</td><td>5 GHz</td></tr>
<tr><td>Wi-Fi 6 / 6E</td><td>802.11ax</td><td>2,4 und 5 GHz / zusätzlich 6 GHz</td></tr>
<tr><td>Wi-Fi 7</td><td>802.11be</td><td>2,4, 5 und 6 GHz</td></tr>
</tbody></table>
<div class="box merke"><b>Merke</b> 2,4 GHz: größere Reichweite, aber weniger Kanäle und mehr Störungen. 5/6 GHz: schneller, aber geringere Reichweite durch Wände.</div>

<h2>WLAN-Sicherheit</h2>
<ul>
<li><b>WEP</b> und <b>WPA</b> (TKIP): unsicher – nicht mehr verwenden.</li>
<li><b>WPA2</b> (AES/CCMP): Mindeststandard.</li>
<li><b>WPA3</b>: aktueller Standard, SAE statt PSK-Handshake, besser gegen Wörterbuchangriffe.</li>
<li><b>Enterprise-Modus</b> (802.1X mit RADIUS-Server): jeder Nutzer meldet sich mit eigenen Zugangsdaten an – besser als ein gemeinsames WLAN-Passwort.</li>
</ul>`,
  },
];
