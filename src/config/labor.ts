/** Stationen des interaktiven IT-Labors. Reihenfolge = Anzeige auf /labor. */
export interface LabStation {
  slug: string;
  title: string;
  kurz: string;
  icon: string;
  gruppe: 'Netzwerk' | 'Systeme und Sicherheit' | 'Programmierung und Projekt';
  /** Kapitel-Slugs, die zur Station passen */
  kapitel: string[];
  /** Kurze Anleitung (Markdown-frei) */
  anleitung: string;
}

export const LAB_STATIONS: LabStation[] = [
  {
    slug: 'netzwerk-konfigurieren',
    title: 'Netzwerk konfigurieren',
    kurz: 'Einem Büro-PC eine statische IPv4-Konfiguration geben und prüfen, ob Gateway, Internet und DNS funktionieren.',
    icon: 'network',
    gruppe: 'Netzwerk',
    kapitel: ['netzwerkdiagnose-und-konfiguration', 'subnetting-ipv4', 'dhcp-und-dns'],
    anleitung:
      'Trage IP-Adresse, Subnetzmaske, Standardgateway und DNS-Server ein. Die Station prüft jede Angabe gegen den Adressplan des Büros und simuliert danach ping und Namensauflösung. Probiere auch absichtlich falsche Werte aus – an den Meldungen lernst du am meisten.',
  },
  {
    slug: 'ip-adressen',
    title: 'IPv4 und IPv6 üben',
    kurz: 'Adressen einordnen (privat, APIPA, Loopback …) und IPv6-Adressen kürzen, erweitern und bestimmen.',
    icon: 'binary',
    gruppe: 'Netzwerk',
    kapitel: ['subnetting-ipv4', 'ipv6', 'switching-routing-arp-nat'],
    anleitung:
      'Gib eine IPv4-Adresse ein und lies, zu welchem Bereich sie gehört. Im IPv6-Werkzeug kannst du Adressen kürzen und vollständig ausschreiben und den Adresstyp bestimmen.',
  },
  {
    slug: 'subnetting',
    title: 'Subnetting-Aufgaben lösen',
    kurz: 'Netz- und Broadcastadresse, Hostbereich und Maske berechnen – mit Binärdarstellung zum Nachvollziehen.',
    icon: 'split',
    gruppe: 'Netzwerk',
    kapitel: ['subnetting-ipv4'],
    anleitung:
      'Rechne zuerst selbst auf Papier und vergleiche dann. Ändere Adresse und Präfix, bis du das Muster der Blockgrößen sicher erkennst. Unbegrenzt neue Aufgaben mit VLSM und Rechenweg gibt es im Rechentrainer „IPv4 & Subnetting“ (/trainer/subnetting).',
  },
  {
    slug: 'dns-dhcp',
    title: 'DHCP und DNS verstehen',
    kurz: 'Den DORA-Ablauf und eine DNS-Auflösung Schritt für Schritt mit allen Adressen verfolgen.',
    icon: 'route',
    gruppe: 'Netzwerk',
    kapitel: ['dhcp-und-dns', 'netzwerkdiagnose-und-konfiguration'],
    anleitung:
      'Wähle DHCP oder DNS und gehe mit „Weiter“ durch die Schritte. Achte darauf, wer sendet, an welche Adresse (Unicast oder Broadcast) und welche Information im Paket steckt.',
  },
  {
    slug: 'firewall',
    title: 'Firewall-Regeln ausprobieren',
    kurz: 'Pakete gegen ein Regelwerk prüfen und sehen, warum die Reihenfolge der Regeln entscheidet.',
    icon: 'shield',
    gruppe: 'Netzwerk',
    kapitel: ['firewall-und-vpn', 'tcp-udp-ports'],
    anleitung:
      'Wähle ein Paket und beobachte, welche Regel greift. Finde heraus, warum das Gästenotebook trotz Sperrregel ins Internet kommt, und überlege, wie die Regeln umsortiert werden müssten.',
  },
  {
    slug: 'netzwerkfehler',
    title: 'Netzwerkfehler simulieren',
    kurz: 'Ein zufälliger Fehler ist eingebaut: Mit ipconfig, ping, nslookup, tracert und arp die Ursache finden.',
    icon: 'bug',
    gruppe: 'Netzwerk',
    kapitel: ['netzwerkdiagnose-und-konfiguration', 'dhcp-und-dns', 'dateisysteme-rechte-kommandozeile'],
    anleitung:
      'Lies die Störungsmeldung, führe Befehle aus und stelle eine Diagnose. Ziel ist, mit möglichst wenigen Befehlen systematisch zur Ursache zu kommen – von unten nach oben.',
  },
  {
    slug: 'osi-modell',
    title: 'OSI-Modell untersuchen',
    kurz: 'Schichten, Protokolle und Geräte erkunden und ein Paket auf seinem Weg durch das Netz begleiten.',
    icon: 'layers',
    gruppe: 'Netzwerk',
    kapitel: ['osi-und-tcp-ip-modell', 'switching-routing-arp-nat'],
    anleitung:
      'Klicke die Schichten an, um Aufgaben, Protokolle, Geräte und Dateneinheiten zu sehen. Im zweiten Teil siehst du, welche Adressen sich auf dem Weg eines Pakets ändern und welche gleich bleiben.',
  },
  {
    slug: 'raid',
    title: 'RAID-Konfigurationen vergleichen',
    kurz: 'RAID-Level und Plattenzahl wählen, Kapazität und Ausfallsicherheit vergleichen und Ausfälle simulieren.',
    icon: 'hard-drive',
    gruppe: 'Systeme und Sicherheit',
    kapitel: ['raid', 'backup-strategien'],
    anleitung:
      'Vergleiche nutzbare Kapazität und Ausfallsicherheit der RAID-Level. Darunter zeigt die Sicherungs-Zeitleiste, warum RAID kein Backup ersetzt.',
  },
  {
    slug: 'hardware',
    title: 'Hardwarekomponenten kennenlernen',
    kurz: 'Ein Mainboard erkunden: Bauteile anklicken, Aufgaben und Prüfungswissen lesen, im Suchspiel festigen.',
    icon: 'cpu',
    gruppe: 'Systeme und Sicherheit',
    kapitel: ['hardware-komponenten', 'schnittstellen-und-peripherie', 'energie-und-stromkosten'],
    anleitung:
      'Im Modus „Erkunden“ zeigt jeder Klick auf ein Bauteil Erklärung und Prüfungswissen. Im Modus „Suchspiel“ wird ein Bauteil genannt, und du klickst es an.',
  },
  {
    slug: 'schreibtischtest',
    title: 'Schreibtischtest trainieren',
    kurz: 'Pseudocode Schritt für Schritt ausführen und die Wertetabelle ausfüllen – mit Prüfung jeder Zelle.',
    icon: 'table',
    gruppe: 'Programmierung und Projekt',
    kapitel: ['schreibtischtest-und-algorithmen', 'struktogramm-und-pap'],
    anleitung:
      'Wähle ein Programm, fülle die Tabelle Zeile für Zeile aus und lass prüfen. Wahrheitswerte als „wahr“ oder „falsch“, Listen mit Kommas.',
  },
  {
    slug: 'netzplan',
    title: 'Netzplan berechnen',
    kurz: 'Vorgänge eingeben, FAZ, FEZ, SAZ, SEZ und Puffer berechnen lassen und den kritischen Pfad finden.',
    icon: 'git-fork',
    gruppe: 'Programmierung und Projekt',
    kapitel: ['netzplan-und-projektplanung', 'projektziele-lasten-pflichtenheft'],
    anleitung:
      'Rechne die Aufgabe zuerst selbst und decke dann die Lösung auf. Eigene Projekte trägst du zeilenweise im Format „Vorgang; Dauer; Vorgänger; Name“ ein.',
  },
];
