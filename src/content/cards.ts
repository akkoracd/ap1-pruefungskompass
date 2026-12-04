import type { Card } from './types';

type Raw = [front: string, back: string];
const deck = (chapter: string, items: Raw[]): Card[] =>
  items.map(([front, back], i) => ({ id: `${chapter}-${i + 1}`, chapter, front, back }));

/** Karteikarten – Rückseiten als kurze HTML-Antworten */
export const CARDS: Card[] = [
  ...deck('pc-komponenten', [
    ['Datenrate USB 2.0?', '480 Mbit/s'],
    ['Datenrate USB 3.2 Gen 1 / Gen 2 / Gen 2x2?', '5 / 10 / 20 Gbit/s'],
    ['Datenrate SATA III?', '6 Gbit/s'],
    ['Was ist ECC-RAM?', 'Arbeitsspeicher mit Fehlerkorrektur (Error Correction Code) – korrigiert Einzelbitfehler, wichtig für Server.'],
    ['Was bedeutet TDP?', 'Thermal Design Power – Wärmeleistung in Watt, für die die Kühlung ausgelegt sein muss.'],
  ]),
  ...deck('raid-speicher', [
    ['RAID 5: nutzbare Kapazität und Ausfalltoleranz?', '(n − 1) × K · 1 Platte darf ausfallen · mind. 3 Platten'],
    ['RAID 6: nutzbare Kapazität und Ausfalltoleranz?', '(n − 2) × K · 2 Platten dürfen ausfallen · mind. 4 Platten'],
    ['RAID 1 vs. RAID 0?', 'RAID 1 = Spiegelung (Sicherheit) · RAID 0 = Striping (Tempo, keine Redundanz)'],
    ['Ersetzt RAID ein Backup?', '<b>Nein.</b> RAID schützt nur gegen Plattenausfall, nicht gegen Löschen, Ransomware oder Brand.'],
    ['Hot-Spare?', 'Reserveplatte, die bei einem Ausfall automatisch einspringt.'],
  ]),
  ...deck('usv-strom', [
    ['USV-Klasse VFD / VI / VFI?', 'Offline (Standby) / Line-Interactive / Online (Doppelwandler)'],
    ['Formel Wirkleistung aus Scheinleistung?', 'P = S × cos φ (W = VA × Leistungsfaktor)'],
    ['Formel Stromkosten?', 'kW × Stunden × Preis pro kWh'],
    ['Netzteil-Aufnahme bei Wirkungsgrad η?', 'Aufnahme = Abgabe ÷ η'],
  ]),
  ...deck('ergonomie-green-it', [
    ['Bildschirm zum Fenster?', 'seitlich – Blickrichtung parallel zum Fenster'],
    ['Welche Verordnung regelt Bildschirmarbeitsplätze?', 'Arbeitsstättenverordnung (ArbStättV), Anhang 6'],
    ['Blauer Engel?', 'deutsches Umweltzeichen (Energie, Schadstoffe, Recycling, Lärm)'],
    ['TCO Certified?', 'Siegel für Nachhaltigkeit, Ergonomie und soziale Herstellung'],
  ]),
  ...deck('osi-protokolle', [
    ['OSI-Schichten 1–7?', 'Bitübertragung · Sicherung · Vermittlung · Transport · Sitzung · Darstellung · Anwendung'],
    ['Ports: SSH, DNS, HTTPS, RDP?', '22 · 53 · 443 · 3389'],
    ['Ports: SMTP, IMAPS, POP3S, LDAPS?', '25 (587) · 993 · 995 · 636'],
    ['DHCP-Ablauf?', 'DORA: Discover · Offer · Request · Acknowledge'],
    ['TCP 3-Way-Handshake?', 'SYN → SYN-ACK → ACK'],
  ]),
  ...deck('ipv4-subnetting', [
    ['Private IPv4-Bereiche?', '10.0.0.0/8 · 172.16.0.0/12 · 192.168.0.0/16'],
    ['Nutzbare Hosts?', '2<sup>(32 − Präfix)</sup> − 2'],
    ['Schrittweite?', '256 − Maskenwert im interessanten Oktett'],
    ['APIPA-Bereich?', '169.254.0.0/16 – kein DHCP-Server erreichbar'],
    ['Maskenwerte für 1–8 Einsen?', '128 · 192 · 224 · 240 · 248 · 252 · 254 · 255'],
  ]),
  ...deck('ipv6', [
    ['Länge einer IPv6-Adresse?', '128 Bit, 8 Blöcke à 16 Bit (4 Hex-Ziffern)'],
    ['Link-Local-Präfix?', 'fe80::/10'],
    ['Unique Local (privat)?', 'fc00::/7, in der Praxis fd00::/8'],
    ['Regel für ::?', 'Ersetzt aufeinanderfolgende Null-Blöcke – nur <b>einmal</b> pro Adresse.'],
    ['SLAAC?', 'Stateless Address Autoconfiguration: Host bildet seine Adresse aus dem Präfix im Router Advertisement.'],
  ]),
  ...deck('dateneinheiten', [
    ['1 KiB / 1 kB?', '1.024 Byte / 1.000 Byte'],
    ['1 MiB in Byte?', '2<sup>20</sup> = 1.048.576 Byte'],
    ['Formel Übertragungszeit?', 'Datenmenge in bit ÷ Datenrate in bit/s'],
    ['Speicherbedarf Bild?', 'Breite × Höhe × Farbtiefe (bit) ÷ 8 = Byte'],
  ]),
  ...deck('netzwerkkomponenten', [
    ['PoE / PoE+ / PoE++?', '802.3af 15,4 W · 802.3at 30 W · 802.3bt 60/90 W'],
    ['Access-Port vs. Trunk-Port?', 'Access: ein VLAN, untagged · Trunk: mehrere VLANs, tagged (802.1Q)'],
    ['Wi-Fi 6 = ?', 'IEEE 802.11ax'],
    ['Sicherster WLAN-Standard?', 'WPA3 (am besten Enterprise mit 802.1X/RADIUS)'],
  ]),
  ...deck('it-sicherheit', [
    ['Die drei Schutzziele?', 'Vertraulichkeit · Integrität · Verfügbarkeit'],
    ['MFA-Faktoren?', 'Wissen · Besitz · Inhärenz (Biometrie)'],
    ['Maximumprinzip?', 'Ein System erbt den höchsten Schutzbedarf der darauf laufenden Anwendungen.'],
    ['Symmetrisch vs. asymmetrisch?', 'ein gemeinsamer Schlüssel (AES, schnell) vs. Schlüsselpaar öffentlich/privat (RSA, langsam)'],
    ['Digitale Signatur?', 'Hash wird mit dem <b>privaten</b> Schlüssel des Absenders signiert, mit dessen öffentlichem geprüft.'],
  ]),
  ...deck('datenschutz', [
    ['Meldefrist Datenpanne?', '72 Stunden an die Aufsichtsbehörde (Art. 33 DSGVO)'],
    ['Wann AV-Vertrag?', 'Wenn ein Dienstleister personenbezogene Daten im Auftrag verarbeitet (Art. 28 DSGVO).'],
    ['Auskunftsrecht?', 'Art. 15 DSGVO'],
    ['Recht auf Löschung?', 'Art. 17 DSGVO'],
    ['Datenschutzbeauftragter Pflicht ab?', 'in der Regel 20 Personen mit ständiger automatisierter Verarbeitung (§ 38 BDSG)'],
  ]),
  ...deck('datensicherung', [
    ['Restore bei inkrementeller Sicherung?', 'Vollsicherung + <b>alle</b> Inkremente'],
    ['Restore bei differenzieller Sicherung?', 'Vollsicherung + <b>letzte</b> differenzielle Sicherung'],
    ['3-2-1-Regel?', '3 Kopien · 2 Medientypen · 1 außer Haus'],
    ['RPO vs. RTO?', 'RPO = max. Datenverlust (Sicherungsintervall) · RTO = max. Wiederherstellungsdauer'],
  ]),
  ...deck('schreibtischtest', [
    ['17 MOD 5 und 17 DIV 5?', '2 (Rest) und 3 (ganzzahliger Quotient)'],
    ['Kopf- vs. fußgesteuerte Schleife?', 'Kopf: Prüfung vorher, evtl. 0 Durchläufe · Fuß: Prüfung nachher, mind. 1 Durchlauf'],
    ['Was ist ein Schreibtischtest?', 'Algorithmus von Hand ausführen und alle Variablen Schritt für Schritt in einer Wertetabelle notieren.'],
  ]),
  ...deck('erm-sql', [
    ['Umsetzung n:m?', 'Zwischentabelle mit beiden Fremdschlüsseln'],
    ['Fremdschlüssel bei 1:n?', 'auf der n-Seite'],
    ['WHERE vs. HAVING?', 'WHERE filtert Zeilen vor dem Gruppieren, HAVING filtert Gruppen danach.'],
    ['Platzhalter bei LIKE?', '% = beliebig viele Zeichen · _ = genau ein Zeichen'],
  ]),
  ...deck('betriebssysteme-virtualisierung', [
    ['Hypervisor Typ 1 vs. Typ 2?', 'Typ 1 direkt auf Hardware (ESXi, Hyper-V) · Typ 2 auf einem Betriebssystem (VirtualBox)'],
    ['IaaS / PaaS / SaaS?', 'Infrastruktur / Plattform / fertige Software als Dienst'],
    ['Max. Dateigröße FAT32?', '4 GiB'],
    ['Copyleft?', 'Weitergaben veränderter Software müssen unter derselben Lizenz stehen (z. B. GPL).'],
  ]),
  ...deck('nutzwertanalyse', [
    ['Nutzwert berechnen?', 'Summe aus (Gewicht × Punkte) aller Kriterien'],
    ['Summe der Gewichte?', '100 %'],
    ['Kritik an der Nutzwertanalyse?', 'Gewichtung und Punktvergabe sind subjektiv.'],
  ]),
  ...deck('kalkulation', [
    ['Schema Bezugskalkulation?', 'Listenpreis − Rabatt = Zieleinkaufspreis − Skonto = Bareinkaufspreis + Bezugskosten = Bezugspreis'],
    ['Brutto → netto (19 % USt)?', 'Brutto ÷ 1,19'],
    ['Amortisationsdauer?', 'Investition ÷ jährliche Einsparung'],
    ['Stundensatz?', 'Jahreskosten ÷ produktive Stunden'],
  ]),
  ...deck('netzplan', [
    ['FAZ bei mehreren Vorgängern?', 'der <b>größte</b> FEZ der Vorgänger'],
    ['SEZ bei mehreren Nachfolgern?', 'der <b>kleinste</b> SAZ der Nachfolger'],
    ['Gesamtpuffer?', 'SAZ − FAZ (= SEZ − FEZ)'],
    ['Kritischer Pfad?', 'Kette aller Vorgänge mit Gesamtpuffer 0'],
    ['Lastenheft vs. Pflichtenheft?', 'Lastenheft: Auftraggeber, „Was?“ · Pflichtenheft: Auftragnehmer, „Wie?“'],
  ]),
];
