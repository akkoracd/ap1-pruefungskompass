/**
 * Logik für die Netzwerk-Stationen des IT-Labors:
 *  - IPv4-Adressen einordnen
 *  - eine statische Client-Konfiguration gegen ein Szenario prüfen
 *  - Netzwerkfehler simulieren (vereinfachte, Windows-ähnliche Befehlsausgaben)
 *
 * Alles läuft im Browser ohne echte Netzwerkzugriffe.
 */
import { ipToInt, isValidIPv4, maskToPrefix, prefixToMask, sameNetwork, subnetInfo } from './network';

/* ------------------------------ Adressen einordnen ------------------------------ */

export type IPv4Kind =
  | 'ungueltig'
  | 'unspezifiziert'
  | 'loopback'
  | 'apipa'
  | 'privat'
  | 'cgnat'
  | 'dokumentation'
  | 'multicast'
  | 'broadcast'
  | 'reserviert'
  | 'oeffentlich';

export const IPV4_KIND_TEXT: Record<IPv4Kind, string> = {
  ungueltig: 'keine gültige IPv4-Adresse',
  unspezifiziert: 'unspezifizierte Adresse (0.0.0.0) – „diese Adresse noch unbekannt“, z. B. beim DHCP-Discover',
  loopback: 'Loopback (127.0.0.0/8) – der eigene Rechner',
  apipa: 'Link-Local / APIPA (169.254.0.0/16) – automatisch vergeben, wenn kein DHCP-Server antwortet',
  privat: 'privat nach RFC 1918 – im Internet nicht geroutet, Zugang per NAT',
  cgnat: 'Shared Address Space (100.64.0.0/10, RFC 6598) – Carrier-Grade-NAT beim Provider',
  dokumentation: 'Dokumentationsbereich (RFC 5737) – nur für Beispiele',
  multicast: 'Multicast (224.0.0.0/4) – Gruppenadresse',
  broadcast: 'Limited Broadcast (255.255.255.255) – alle Geräte im eigenen Segment',
  reserviert: 'reserviert (240.0.0.0/4)',
  oeffentlich: 'öffentlich – im Internet routbar',
};

function inRange(ip: string, base: string, prefix: number): boolean {
  return sameNetwork(ip, base, prefix);
}

export function classifyIPv4(ip: string): IPv4Kind {
  const s = ip.trim();
  if (!isValidIPv4(s)) return 'ungueltig';
  if (s === '0.0.0.0') return 'unspezifiziert';
  if (s === '255.255.255.255') return 'broadcast';
  if (inRange(s, '127.0.0.0', 8)) return 'loopback';
  if (inRange(s, '169.254.0.0', 16)) return 'apipa';
  if (inRange(s, '10.0.0.0', 8) || inRange(s, '172.16.0.0', 12) || inRange(s, '192.168.0.0', 16)) return 'privat';
  if (inRange(s, '100.64.0.0', 10)) return 'cgnat';
  if (inRange(s, '192.0.2.0', 24) || inRange(s, '198.51.100.0', 24) || inRange(s, '203.0.113.0', 24)) return 'dokumentation';
  if (inRange(s, '224.0.0.0', 4)) return 'multicast';
  if (inRange(s, '240.0.0.0', 4)) return 'reserviert';
  return 'oeffentlich';
}

/** Präfix aus „/24“, „24“ oder „255.255.255.0“; null bei ungültiger Eingabe. */
export function parsePrefix(input: string): number | null {
  const s = input.trim().replace(/^\//, '');
  if (/^\d{1,2}$/.test(s)) {
    const n = Number(s);
    return n >= 0 && n <= 32 ? n : null;
  }
  if (!isValidIPv4(s)) return null;
  try {
    return maskToPrefix(s);
  } catch {
    return null;
  }
}

/* ------------------------------ Konfiguration prüfen ------------------------------ */

export interface LabScenario {
  /** Netz in CIDR-Schreibweise, z. B. 192.168.50.0/24 */
  netz: string;
  gateway: string;
  dnsServer: string;
  /** DHCP-Bereich (erste und letzte Adresse) */
  dhcp: [string, string];
  /** Bereits belegte Adressen mit Gerätename */
  belegt: Record<string, string>;
}

export interface ClientConfig {
  ip: string;
  maske: string;
  gateway: string;
  dns: string;
}

export type CheckLevel = 'ok' | 'warnung' | 'fehler';
export interface ConfigCheck {
  id: string;
  level: CheckLevel;
  text: string;
}

export interface ConfigResult {
  checks: ConfigCheck[];
  /** Simulierte Testergebnisse */
  pingGateway: boolean;
  pingInternet: boolean;
  dnsIntern: boolean;
  dnsExtern: boolean;
}

export const BUERO_SZENARIO: LabScenario = {
  netz: '192.168.50.0/24',
  gateway: '192.168.50.1',
  dnsServer: '192.168.50.2',
  dhcp: ['192.168.50.100', '192.168.50.199'],
  belegt: {
    '192.168.50.1': 'Router',
    '192.168.50.2': 'DNS- und Domänenserver',
    '192.168.50.10': 'Dateiserver',
    '192.168.50.20': 'Netzwerkdrucker',
  },
};

const PUBLIC_RESOLVERS = ['9.9.9.9', '1.1.1.1', '8.8.8.8', '149.112.112.112', '1.0.0.1', '8.8.4.4'];

export function checkClientConfig(cfg: ClientConfig, sc: LabScenario = BUERO_SZENARIO): ConfigResult {
  const checks: ConfigCheck[] = [];
  const add = (id: string, level: CheckLevel, text: string) => checks.push({ id, level, text });
  const [netBase, netPrefixStr] = sc.netz.split('/');
  const netPrefix = Number(netPrefixStr);
  const ip = cfg.ip.trim();
  const gw = cfg.gateway.trim();
  const dns = cfg.dns.trim();
  const prefix = parsePrefix(cfg.maske);

  const ipValid = isValidIPv4(ip);
  if (!ipValid) add('ip', 'fehler', 'Die IP-Adresse ist keine gültige IPv4-Adresse (vier Zahlen von 0 bis 255, durch Punkte getrennt).');
  if (prefix === null) add('maske', 'fehler', 'Die Subnetzmaske ist ungültig. Erlaubt sind z. B. 255.255.255.0 oder /24.');

  let localOk = false;
  if (ipValid && prefix !== null) {
    const inNet = sameNetwork(ip, netBase, netPrefix);
    if (!inNet) add('netz', 'fehler', `Die Adresse liegt nicht im Büronetz ${sc.netz}. Andere Geräte (Router, Server) sind so nicht erreichbar.`);
    else add('netz', 'ok', `Die Adresse liegt im Büronetz ${sc.netz}.`);

    if (prefix !== netPrefix)
      add('maske', 'fehler', `Die Maske ${prefixToMask(prefix)} (/${prefix}) passt nicht zum Netz. Richtig ist ${prefixToMask(netPrefix)} (/${netPrefix}).`);
    else add('maske', 'ok', `Die Maske ${prefixToMask(prefix)} passt zum Netz.`);

    const info = subnetInfo(ip, netPrefix);
    const special = ip === info.network || ip === info.broadcast;
    if (inNet && special) add('spezial', 'fehler', `${ip} ist die ${ip === info.network ? 'Netzadresse' : 'Broadcastadresse'} und darf keinem Gerät zugewiesen werden.`);

    const owner = sc.belegt[ip];
    if (owner) add('doppelt', 'fehler', `Adresskonflikt: ${ip} ist bereits vom Gerät „${owner}“ belegt.`);

    const n = ipToInt(ip);
    const inDhcp = n >= ipToInt(sc.dhcp[0]) && n <= ipToInt(sc.dhcp[1]);
    if (inNet && inDhcp)
      add('dhcp', 'warnung', `Die Adresse liegt im DHCP-Bereich (${sc.dhcp[0]} bis ${sc.dhcp[1]}). Der DHCP-Server könnte sie zusätzlich an ein anderes Gerät vergeben.`);

    localOk = inNet && prefix === netPrefix && !special && !owner;
  }

  let gwOk = false;
  if (!isValidIPv4(gw)) add('gateway', 'fehler', 'Das Standardgateway ist keine gültige IPv4-Adresse.');
  else if (ipValid && prefix !== null && !sameNetwork(ip, gw, prefix))
    add('gateway', 'fehler', 'Das Standardgateway liegt nicht im eigenen Subnetz – der Client kann es nicht direkt erreichen.');
  else if (gw !== sc.gateway) add('gateway', 'fehler', `Unter ${gw} gibt es keinen Router. Der Router des Büros hat die Adresse ${sc.gateway}.`);
  else {
    add('gateway', 'ok', 'Das Standardgateway ist der Router des Büros.');
    gwOk = true;
  }

  let dnsIntern = false;
  let dnsExtern = false;
  const pingGateway = localOk && gwOk;
  const pingInternet = pingGateway;
  if (!isValidIPv4(dns)) add('dns', 'fehler', 'Der DNS-Server ist keine gültige IPv4-Adresse.');
  else if (dns === sc.dnsServer) {
    add('dns', 'ok', 'Der interne DNS-Server löst interne und externe Namen auf.');
    dnsIntern = localOk;
    dnsExtern = localOk && pingInternet;
  } else if (PUBLIC_RESOLVERS.includes(dns)) {
    add('dns', 'warnung', 'Ein öffentlicher DNS-Server löst Internetnamen auf, kennt aber keine internen Namen (z. B. den Dateiserver oder die Domäne).');
    dnsExtern = pingInternet;
  } else add('dns', 'fehler', `Unter ${dns} antwortet kein DNS-Server. Der DNS-Server des Büros ist ${sc.dnsServer}.`);

  return { checks, pingGateway, pingInternet, dnsIntern, dnsExtern };
}

/* ------------------------------ Fehler simulieren ------------------------------ */

export type FaultId = 'kabel' | 'dhcp' | 'gateway' | 'dns' | 'maske' | 'konflikt';

export interface Fault {
  id: FaultId;
  diagnose: string;
  meldung: string;
  ursache: string;
  loesung: string;
}

export const FAULTS: Fault[] = [
  {
    id: 'kabel',
    diagnose: 'Keine physische Verbindung (Kabel oder WLAN)',
    meldung: 'Herr Weber: „Seit ich den Schreibtisch umgestellt habe, geht gar nichts mehr.“',
    ursache: 'Das Netzwerkkabel ist nicht gesteckt bzw. defekt. `ipconfig` meldet „Medium getrennt“.',
    loesung: 'Kabel und Port prüfen (Link-LED), anderes Patchkabel testen, Switchport kontrollieren.',
  },
  {
    id: 'dhcp',
    diagnose: 'Kein DHCP-Server erreichbar (APIPA-Adresse)',
    meldung: 'Frau Yilmaz: „Mein Rechner zeigt ein gelbes Dreieck am Netzwerksymbol.“',
    ursache: 'Der Client hat keine Antwort vom DHCP-Server erhalten und sich die APIPA-Adresse 169.254.x.x gegeben.',
    loesung: 'DHCP-Dienst und Adresspool prüfen, VLAN des Switchports kontrollieren, danach `ipconfig /renew`.',
  },
  {
    id: 'gateway',
    diagnose: 'Falsches Standardgateway',
    meldung: 'Herr Krause: „Interne Laufwerke gehen, aber keine einzige Webseite.“',
    ursache: 'Als Gateway ist 192.168.50.254 eingetragen; dort gibt es keinen Router. Das lokale Netz funktioniert, alles außerhalb nicht.',
    loesung: 'Gateway auf 192.168.50.1 korrigieren (statisch oder in der DHCP-Option 3 „Router“).',
  },
  {
    id: 'dns',
    diagnose: 'DNS-Server falsch eingetragen oder ausgefallen',
    meldung: 'Frau Lange: „Outlook und der Browser gehen nicht, aber die Fernwartung des Herstellers per IP-Adresse schon.“',
    ursache: 'Der eingetragene DNS-Server 192.168.50.3 existiert nicht. IP-Verbindungen funktionieren, Namen werden nicht aufgelöst.',
    loesung: 'DNS-Server auf 192.168.50.2 korrigieren, danach `ipconfig /flushdns`.',
  },
  {
    id: 'maske',
    diagnose: 'Falsche Subnetzmaske',
    meldung: 'Herr Neumann: „Der neue PC hat eine feste Adresse bekommen und kommt nirgends hin – außer zum Drucker nebenan.“',
    ursache: 'Mit 255.255.255.128 liegt 192.168.50.200 im Netz 192.168.50.128/25. Das Gateway 192.168.50.1 liegt aus Sicht des Clients in einem anderen Netz und ist nicht erreichbar.',
    loesung: 'Maske auf 255.255.255.0 korrigieren.',
  },
  {
    id: 'konflikt',
    diagnose: 'IP-Adresskonflikt (doppelte Adresse)',
    meldung: 'Frau Becker: „Der Drucker ist seit heute weg, und mein PC meldet irgendwas mit Konflikt.“',
    ursache: 'Dem PC wurde statisch 192.168.50.20 zugewiesen – die Adresse des Netzwerkdruckers. Windows erkennt den Konflikt und verwendet die Adresse nicht.',
    loesung: 'Dem PC eine freie Adresse außerhalb des DHCP-Bereichs geben bzw. auf DHCP umstellen; Adressplan pflegen.',
  },
];

export const COMMANDS = [
  'ipconfig /all',
  'ping 192.168.50.1',
  'ping 9.9.9.9',
  'nslookup www.example.org',
  'ping www.example.org',
  'tracert 9.9.9.9',
  'arp -a',
] as const;
export type LabCommand = (typeof COMMANDS)[number];

const MAC = '3C-52-82-1A-7F-04';

function ipconfigOut(f: FaultId): string {
  if (f === 'kabel')
    return ['Ethernet-Adapter Ethernet:', '', '   Medienstatus. . . . . . . . . . . : Medium getrennt', `   Physische Adresse . . . . . . . . : ${MAC}`, '   DHCP aktiviert. . . . . . . . . . : Ja'].join('\n');
  const conf = {
    dhcp: { dhcp: 'Ja', ip: '169.254.37.12(Bevorzugt)', mask: '255.255.0.0', gw: '', dns: '' },
    gateway: { dhcp: 'Nein', ip: '192.168.50.123(Bevorzugt)', mask: '255.255.255.0', gw: '192.168.50.254', dns: '192.168.50.2' },
    dns: { dhcp: 'Nein', ip: '192.168.50.123(Bevorzugt)', mask: '255.255.255.0', gw: '192.168.50.1', dns: '192.168.50.3' },
    maske: { dhcp: 'Nein', ip: '192.168.50.200(Bevorzugt)', mask: '255.255.255.128', gw: '192.168.50.1', dns: '192.168.50.2' },
    konflikt: { dhcp: 'Nein', ip: '192.168.50.20(Duplikat)', mask: '255.255.255.0', gw: '192.168.50.1', dns: '192.168.50.2' },
  }[f];
  return [
    'Ethernet-Adapter Ethernet:',
    '',
    '   Medienstatus. . . . . . . . . . . : verbunden',
    `   Physische Adresse . . . . . . . . : ${MAC}`,
    `   DHCP aktiviert. . . . . . . . . . : ${conf.dhcp}`,
    `   IPv4-Adresse  . . . . . . . . . . : ${conf.ip}`,
    `   Subnetzmaske  . . . . . . . . . . : ${conf.mask}`,
    `   Standardgateway . . . . . . . . . : ${conf.gw}`,
    `   DNS-Server  . . . . . . . . . . . : ${conf.dns}`,
  ].join('\n');
}

function pingOk(target: string, ip: string, ttl: number, ms: number): string {
  const lines = [`Ping wird ausgeführt für ${target} mit 32 Bytes Daten:`];
  for (let i = 0; i < 4; i++) lines.push(`Antwort von ${ip}: Bytes=32 Zeit=${ms + (i % 2)}ms TTL=${ttl}`);
  lines.push('', `Ping-Statistik für ${ip}:`, '    Pakete: Gesendet = 4, Empfangen = 4, Verloren = 0', '    (0% Verlust)');
  return lines.join('\n');
}

function pingFail(target: string, line: string): string {
  return [`Ping wird ausgeführt für ${target} mit 32 Bytes Daten:`, line, line, line, line, '', `Ping-Statistik für ${target}:`, '    Pakete: Gesendet = 4, Empfangen = 0, Verloren = 4', '    (100% Verlust)'].join('\n');
}

const GENERAL = 'PING: Fehler bei der Übertragung. Allgemeiner Fehler.';
const NAME_FAIL = 'Ping-Anforderung konnte Host "www.example.org" nicht finden. Überprüfen Sie den Namen, und versuchen Sie es erneut.';

/** Vereinfachte, Windows-ähnliche Ausgabe eines Befehls beim gegebenen Fehler. */
export function runCommand(f: FaultId, cmd: LabCommand): string {
  const net = f === 'kabel' || f === 'dhcp' || f === 'maske' || f === 'konflikt';
  const gwBroken = f === 'gateway';
  switch (cmd) {
    case 'ipconfig /all':
      return ipconfigOut(f);
    case 'ping 192.168.50.1':
      if (f === 'kabel' || f === 'konflikt') return pingFail('192.168.50.1', GENERAL);
      if (net) return pingFail('192.168.50.1', GENERAL);
      return pingOk('192.168.50.1', '192.168.50.1', 64, 1);
    case 'ping 9.9.9.9':
      if (f === 'kabel' || f === 'konflikt') return pingFail('9.9.9.9', GENERAL);
      if (net) return pingFail('9.9.9.9', GENERAL);
      if (gwBroken) return pingFail('9.9.9.9', 'Antwort von 192.168.50.123: Zielhost nicht erreichbar.');
      return pingOk('9.9.9.9', '9.9.9.9', 57, 14);
    case 'nslookup www.example.org':
      if (f === 'dhcp') return ['*** Standardserver sind nicht verfügbar.', 'Server:  UnKnown', 'Address:  ::1', '', '*** Zeitüberschreitung bei Anforderung an UnKnown.'].join('\n');
      if (net) return ['DNS request timed out.', '    timeout was 2 seconds.', 'Server:  UnKnown', 'Address:  192.168.50.2', '', '*** Zeitüberschreitung bei Anforderung an UnKnown.'].join('\n');
      if (f === 'dns') return ['DNS request timed out.', '    timeout was 2 seconds.', 'Server:  UnKnown', 'Address:  192.168.50.3', '', '*** Zeitüberschreitung bei Anforderung an UnKnown.'].join('\n');
      // Gateway-Fehler: Der interne DNS-Server ist lokal erreichbar und löst über seine eigene Verbindung auf.
      return ['Server:  dc01.buero.local', 'Address:  192.168.50.2', '', 'Nicht autorisierende Antwort:', 'Name:    www.example.org', 'Addresses:  2606:2800:21f:cb07:6820:80da:af6b:8b2c', '          93.184.215.14'].join('\n');
    case 'ping www.example.org':
      if (f === 'kabel' || f === 'konflikt' || f === 'dhcp' || f === 'maske' || f === 'dns') return NAME_FAIL;
      if (gwBroken) return pingFail('www.example.org [93.184.215.14]', 'Antwort von 192.168.50.123: Zielhost nicht erreichbar.');
      return pingOk('www.example.org [93.184.215.14]', '93.184.215.14', 54, 18);
    case 'tracert 9.9.9.9': {
      const head = 'Routenverfolgung zu dns9.quad9.net [9.9.9.9] über maximal 30 Hops:\n';
      if (f === 'kabel' || f === 'konflikt') return head + '\nÜbertragung fehlgeschlagen. Allgemeiner Fehler.';
      if (net) return head + '\nÜbertragung fehlgeschlagen. Allgemeiner Fehler.';
      if (gwBroken) return head + '\n  1  192.168.50.123  meldet: Zielhost nicht erreichbar.\n\nAblaufverfolgung beendet.';
      return head + '\n  1    <1 ms    <1 ms    <1 ms  192.168.50.1\n  2     9 ms     8 ms     9 ms  100.71.0.1\n  3    12 ms    11 ms    12 ms  dns9.quad9.net [9.9.9.9]\n\nAblaufverfolgung beendet.';
    }
    case 'arp -a':
      if (f === 'kabel') return 'Keine ARP-Einträge gefunden.';
      if (f === 'dhcp') return 'Schnittstelle: 169.254.37.12 --- 0x7\n  Internetadresse       Physische Adresse     Typ\n  169.254.255.255       ff-ff-ff-ff-ff-ff     statisch';
      if (f === 'konflikt')
        return 'Schnittstelle: 192.168.50.20 --- 0x7\n  Internetadresse       Physische Adresse     Typ\n  192.168.50.20         00-1b-a9-44-c0-12     dynamisch   ← anderes Gerät mit derselben IP';
      if (f === 'gateway') return 'Schnittstelle: 192.168.50.123 --- 0x7\n  Internetadresse       Physische Adresse     Typ\n  192.168.50.2          00-15-5d-01-0a-02     dynamisch\n  192.168.50.255        ff-ff-ff-ff-ff-ff     statisch';
      if (f === 'maske') return 'Schnittstelle: 192.168.50.200 --- 0x7\n  Internetadresse       Physische Adresse     Typ\n  192.168.50.201        00-1b-a9-44-c0-77     dynamisch\n  192.168.50.255        ff-ff-ff-ff-ff-ff     statisch';
      return 'Schnittstelle: 192.168.50.123 --- 0x7\n  Internetadresse       Physische Adresse     Typ\n  192.168.50.1          00-0d-b9-5e-21-01     dynamisch\n  192.168.50.255        ff-ff-ff-ff-ff-ff     statisch';
  }
}

/** Welche Befehle zeigen den Fehler am deutlichsten? (für die Rückmeldung) */
export const KEY_COMMAND: Record<FaultId, LabCommand> = {
  kabel: 'ipconfig /all',
  dhcp: 'ipconfig /all',
  gateway: 'ping 9.9.9.9',
  dns: 'nslookup www.example.org',
  maske: 'ipconfig /all',
  konflikt: 'ipconfig /all',
};
