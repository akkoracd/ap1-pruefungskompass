/**
 * Auswertung von Firewall-Regeln nach dem First-Match-Prinzip.
 * Regeln werden von oben nach unten geprüft; die erste passende Regel entscheidet.
 * Passt keine Regel, greift die Standardrichtlinie (Default Deny).
 */
import { ipToInt, isValidIPv4, prefixToMaskInt } from './network';

export type Protocol = 'TCP' | 'UDP' | 'ICMP' | 'any';
export type Action = 'erlauben' | 'verwerfen';

export interface FirewallRule {
  nr: number;
  quelle: string; // "any", "192.168.1.0/24" oder "10.0.0.5"
  ziel: string;
  protokoll: Protocol;
  port: string; // "any", "443", "80,443" oder "1024-65535"
  aktion: Action;
  kommentar?: string;
}

export interface Packet {
  quelle: string;
  ziel: string;
  protokoll: Exclude<Protocol, 'any'>;
  port?: number;
}

export function matchAddress(spec: string, ip: string): boolean {
  const s = spec.trim();
  if (s === 'any') return true;
  if (!isValidIPv4(ip)) throw new Error(`Ungültige Adresse: ${ip}`);
  const [net, pfx] = s.split('/');
  const prefix = pfx === undefined ? 32 : Number(pfx);
  const mask = prefixToMaskInt(prefix);
  return ((ipToInt(ip) & mask) >>> 0) === ((ipToInt(net) & mask) >>> 0);
}

export function matchPort(spec: string, port: number | undefined): boolean {
  const s = spec.trim();
  if (s === 'any') return true;
  if (port === undefined) return false;
  return s.split(',').some((part) => {
    const [a, b] = part.trim().split('-').map(Number);
    return b === undefined ? port === a : port >= a && port <= b;
  });
}

export function ruleMatches(rule: FirewallRule, p: Packet): boolean {
  if (rule.protokoll !== 'any' && rule.protokoll !== p.protokoll) return false;
  if (!matchAddress(rule.quelle, p.quelle) || !matchAddress(rule.ziel, p.ziel)) return false;
  if (p.protokoll === 'ICMP') return rule.port === 'any';
  return matchPort(rule.port, p.port);
}

export function evaluate(rules: FirewallRule[], p: Packet, defaultAction: Action = 'verwerfen') {
  const sorted = [...rules].sort((a, b) => a.nr - b.nr);
  const hit = sorted.find((r) => ruleMatches(r, p));
  return hit ? { aktion: hit.aktion, regel: hit.nr } : { aktion: defaultAction, regel: null };
}
