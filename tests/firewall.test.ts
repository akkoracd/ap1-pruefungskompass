import { describe, expect, it } from 'vitest';
import { evaluate, matchAddress, matchPort, type FirewallRule } from '../src/lib/firewall';

const rules: FirewallRule[] = [
  { nr: 10, quelle: '192.168.10.0/24', ziel: 'any', protokoll: 'TCP', port: '80,443', aktion: 'erlauben' },
  { nr: 20, quelle: '192.168.10.0/24', ziel: '192.168.20.5', protokoll: 'UDP', port: '53', aktion: 'erlauben' },
  { nr: 30, quelle: '192.168.10.66', ziel: 'any', protokoll: 'any', port: 'any', aktion: 'verwerfen' },
  { nr: 40, quelle: '192.168.10.0/24', ziel: 'any', protokoll: 'any', port: 'any', aktion: 'erlauben' },
];

describe('Firewall First-Match', () => {
  it('erkennt Adressen und Ports', () => {
    expect(matchAddress('192.168.10.0/24', '192.168.10.99')).toBe(true);
    expect(matchAddress('192.168.10.0/24', '192.168.11.1')).toBe(false);
    expect(matchAddress('10.0.0.5', '10.0.0.5')).toBe(true);
    expect(matchPort('1024-65535', 51544)).toBe(true);
    expect(matchPort('80,443', 22)).toBe(false);
  });

  it('die erste passende Regel entscheidet', () => {
    // .66 surft per HTTPS: Regel 10 passt vor der Sperrregel 30
    expect(evaluate(rules, { quelle: '192.168.10.66', ziel: '198.51.100.20', protokoll: 'TCP', port: 443 })).toEqual({ aktion: 'erlauben', regel: 10 });
    // .66 per SSH: Regel 30 sperrt
    expect(evaluate(rules, { quelle: '192.168.10.66', ziel: '198.51.100.20', protokoll: 'TCP', port: 22 })).toEqual({ aktion: 'verwerfen', regel: 30 });
    // anderer Client per SSH: Regel 40 erlaubt
    expect(evaluate(rules, { quelle: '192.168.10.7', ziel: '198.51.100.20', protokoll: 'TCP', port: 22 }).regel).toBe(40);
  });

  it('greift auf Default Deny zurück', () => {
    expect(evaluate(rules, { quelle: '10.1.1.1', ziel: '192.168.10.5', protokoll: 'TCP', port: 3389 })).toEqual({ aktion: 'verwerfen', regel: null });
  });

  it('ICMP passt nur auf Regeln ohne Portangabe', () => {
    expect(evaluate(rules, { quelle: '192.168.10.7', ziel: '8.8.8.8', protokoll: 'ICMP' }).regel).toBe(40);
  });
});
