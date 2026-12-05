/**
 * Netzwerk-Hilfsfunktionen (IPv4, Subnetting, IPv6).
 * Reine Funktionen ohne DOM-Zugriff: werden von den interaktiven Komponenten
 * im Browser UND von den Unit-Tests (tests/network.test.ts) genutzt.
 */

export function isValidIPv4(ip: string): boolean {
  const parts = ip.trim().split('.');
  if (parts.length !== 4) return false;
  return parts.every((p) => /^\d{1,3}$/.test(p) && Number(p) <= 255 && String(Number(p)) === p);
}

export function ipToInt(ip: string): number {
  if (!isValidIPv4(ip)) throw new Error(`Ungültige IPv4-Adresse: ${ip}`);
  return ip
    .trim()
    .split('.')
    .reduce((acc, octet) => (acc * 256 + Number(octet)) >>> 0, 0);
}

export function intToIp(n: number): string {
  const v = n >>> 0;
  return [v >>> 24, (v >>> 16) & 255, (v >>> 8) & 255, v & 255].join('.');
}

export function prefixToMaskInt(prefix: number): number {
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) throw new Error(`Ungültige Präfixlänge: ${prefix}`);
  return prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
}

export function prefixToMask(prefix: number): string {
  return intToIp(prefixToMaskInt(prefix));
}

export function maskToPrefix(mask: string): number {
  const m = ipToInt(mask);
  const bin = m.toString(2).padStart(32, '0');
  if (!/^1*0*$/.test(bin)) throw new Error(`Keine gültige Subnetzmaske: ${mask}`);
  return bin.indexOf('0') === -1 ? 32 : bin.indexOf('0');
}

export function toBinaryOctets(ip: string): string {
  return ip
    .split('.')
    .map((o) => Number(o).toString(2).padStart(8, '0'))
    .join('.');
}

export interface SubnetInfo {
  ip: string;
  prefix: number;
  mask: string;
  wildcard: string;
  network: string;
  broadcast: string;
  firstHost: string;
  lastHost: string;
  /** Anzahl nutzbarer Hostadressen (Netz- und Broadcastadresse abgezogen). Für /31 und /32 Sonderfälle nach RFC 3021. */
  usableHosts: number;
  totalAddresses: number;
  isPrivate: boolean;
}

export function subnetInfo(ip: string, prefix: number): SubnetInfo {
  const ipInt = ipToInt(ip);
  const maskInt = prefixToMaskInt(prefix);
  const network = (ipInt & maskInt) >>> 0;
  const total = 2 ** (32 - prefix);
  const broadcast = (network + total - 1) >>> 0;
  let first = network + 1;
  let last = broadcast - 1;
  let usable = total - 2;
  if (prefix === 31) {
    first = network;
    last = broadcast;
    usable = 2;
  } else if (prefix === 32) {
    first = network;
    last = network;
    usable = 1;
  }
  return {
    ip,
    prefix,
    mask: intToIp(maskInt),
    wildcard: intToIp(~maskInt >>> 0),
    network: intToIp(network),
    broadcast: intToIp(broadcast),
    firstHost: intToIp(first),
    lastHost: intToIp(last),
    usableHosts: usable,
    totalAddresses: total,
    isPrivate: isPrivateIPv4(ip),
  };
}

/** Private Adressbereiche nach RFC 1918. */
export function isPrivateIPv4(ip: string): boolean {
  const n = ipToInt(ip);
  const inRange = (base: string, prefix: number) => ((n & prefixToMaskInt(prefix)) >>> 0) === ipToInt(base);
  return inRange('10.0.0.0', 8) || inRange('172.16.0.0', 12) || inRange('192.168.0.0', 16);
}

/** Kleinste Präfixlänge, die mindestens `hosts` nutzbare Adressen bietet. */
export function prefixForHosts(hosts: number): number {
  if (hosts < 1) throw new Error('Mindestens ein Host erforderlich');
  for (let p = 30; p >= 0; p--) {
    if (2 ** (32 - p) - 2 >= hosts) return p;
  }
  throw new Error('Zu viele Hosts für IPv4');
}

/** Teilt ein Netz in `count` gleich große Subnetze (count wird auf die nächste Zweierpotenz aufgerundet). */
export function splitNetwork(networkIp: string, prefix: number, count: number): SubnetInfo[] {
  if (count < 1) throw new Error('Mindestens ein Subnetz');
  const borrowed = Math.ceil(Math.log2(count));
  const newPrefix = prefix + borrowed;
  if (newPrefix > 30) throw new Error('Zu viele Subnetze für dieses Netz');
  const base = (ipToInt(networkIp) & prefixToMaskInt(prefix)) >>> 0;
  const size = 2 ** (32 - newPrefix);
  const result: SubnetInfo[] = [];
  for (let i = 0; i < 2 ** borrowed; i++) {
    result.push(subnetInfo(intToIp(base + i * size), newPrefix));
  }
  return result;
}

export function sameNetwork(a: string, b: string, prefix: number): boolean {
  const m = prefixToMaskInt(prefix);
  return ((ipToInt(a) & m) >>> 0) === ((ipToInt(b) & m) >>> 0);
}

/* ------------------------------ IPv6 ------------------------------ */

const HEX_GROUP = /^[0-9a-f]{1,4}$/i;

/** Expandiert eine IPv6-Adresse auf 8 Blöcke à 4 Hex-Ziffern (Kleinbuchstaben). Präfix (/64) wird abgetrennt. */
export function expandIPv6(input: string): string {
  const addr = input.trim().toLowerCase().split('/')[0] ?? '';
  if ((addr.match(/::/g) ?? []).length > 1) throw new Error('"::" darf nur einmal vorkommen');
  let groups: string[];
  if (addr.includes('::')) {
    const [head, tail] = addr.split('::');
    const h = head ? head.split(':') : [];
    const t = tail ? tail.split(':') : [];
    const missing = 8 - h.length - t.length;
    if (missing < 1) throw new Error('Zu viele Blöcke');
    groups = [...h, ...Array(missing).fill('0'), ...t];
  } else {
    groups = addr.split(':');
  }
  if (groups.length !== 8 || !groups.every((g) => HEX_GROUP.test(g))) {
    throw new Error(`Ungültige IPv6-Adresse: ${input}`);
  }
  return groups.map((g) => g.padStart(4, '0')).join(':');
}

export function isValidIPv6(input: string): boolean {
  try {
    expandIPv6(input);
    return true;
  } catch {
    return false;
  }
}

/**
 * Kürzt eine IPv6-Adresse nach RFC 5952:
 * führende Nullen je Block entfernen, die LÄNGSTE Folge von mindestens zwei Null-Blöcken
 * durch "::" ersetzen (bei Gleichstand die erste), Kleinbuchstaben.
 */
export function compressIPv6(input: string): string {
  const groups = expandIPv6(input)
    .split(':')
    .map((g) => g.replace(/^0+(?=.)/, ''));
  let bestStart = -1;
  let bestLen = 0;
  for (let i = 0; i < 8; ) {
    if (groups[i] === '0') {
      let j = i;
      while (j < 8 && groups[j] === '0') j++;
      if (j - i > bestLen) {
        bestStart = i;
        bestLen = j - i;
      }
      i = j;
    } else {
      i++;
    }
  }
  if (bestLen < 2) return groups.join(':');
  const head = groups.slice(0, bestStart).join(':');
  const tail = groups.slice(bestStart + bestLen).join(':');
  return `${head}::${tail}`;
}

export type IPv6Type =
  | 'Unspezifiziert'
  | 'Loopback'
  | 'Link-Local'
  | 'Unique Local'
  | 'Multicast'
  | 'Global Unicast'
  | 'Dokumentation'
  | 'Sonstige';

export function classifyIPv6(input: string): IPv6Type {
  const full = expandIPv6(input);
  if (full === '0000:0000:0000:0000:0000:0000:0000:0000') return 'Unspezifiziert';
  if (full === '0000:0000:0000:0000:0000:0000:0000:0001') return 'Loopback';
  const first = parseInt(full.slice(0, 4), 16);
  if (full.startsWith('2001:0db8')) return 'Dokumentation';
  if ((first & 0xffc0) === 0xfe80) return 'Link-Local';
  if ((first & 0xfe00) === 0xfc00) return 'Unique Local';
  if ((first & 0xff00) === 0xff00) return 'Multicast';
  if ((first & 0xe000) === 0x2000) return 'Global Unicast';
  return 'Sonstige';
}
