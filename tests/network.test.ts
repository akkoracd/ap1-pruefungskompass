import { describe, expect, it } from 'vitest';
import {
  classifyIPv6,
  compressIPv6,
  expandIPv6,
  isPrivateIPv4,
  isValidIPv4,
  maskToPrefix,
  prefixForHosts,
  prefixToMask,
  sameNetwork,
  splitNetwork,
  subnetInfo,
} from '../src/lib/network';

describe('IPv4', () => {
  it('validiert Adressen', () => {
    expect(isValidIPv4('192.168.1.1')).toBe(true);
    expect(isValidIPv4('256.1.1.1')).toBe(false);
    expect(isValidIPv4('01.2.3.4')).toBe(false);
    expect(isValidIPv4('1.2.3')).toBe(false);
  });

  it('rechnet Präfix und Maske um', () => {
    expect(prefixToMask(26)).toBe('255.255.255.192');
    expect(prefixToMask(21)).toBe('255.255.248.0');
    expect(prefixToMask(0)).toBe('0.0.0.0');
    expect(maskToPrefix('255.255.255.240')).toBe(28);
    expect(() => maskToPrefix('255.255.255.200')).toThrow();
  });

  it('berechnet das Lehrbuchbeispiel 192.168.10.77/26', () => {
    const s = subnetInfo('192.168.10.77', 26);
    expect(s.network).toBe('192.168.10.64');
    expect(s.broadcast).toBe('192.168.10.127');
    expect(s.firstHost).toBe('192.168.10.65');
    expect(s.lastHost).toBe('192.168.10.126');
    expect(s.usableHosts).toBe(62);
    expect(s.wildcard).toBe('0.0.0.63');
  });

  it('berechnet Grenzen im dritten Oktett (10.4.37.200/20)', () => {
    const s = subnetInfo('10.4.37.200', 20);
    expect(s.network).toBe('10.4.32.0');
    expect(s.broadcast).toBe('10.4.47.255');
    expect(s.usableHosts).toBe(4094);
  });

  it('behandelt /31 und /32 als Sonderfälle', () => {
    expect(subnetInfo('10.0.0.1', 31).usableHosts).toBe(2);
    expect(subnetInfo('10.0.0.1', 32).usableHosts).toBe(1);
  });

  it('teilt Netze in gleich große Subnetze', () => {
    const subs = splitNetwork('10.10.0.0', 16, 8);
    expect(subs).toHaveLength(8);
    expect(subs[0].prefix).toBe(19);
    expect(subs[1].network).toBe('10.10.32.0');
    expect(subs[2].network).toBe('10.10.64.0');
    expect(subs[7].broadcast).toBe('10.10.255.255');
    expect(splitNetwork('192.168.40.0', 24, 4)[2].broadcast).toBe('192.168.40.191');
  });

  it('findet das passende Präfix für eine Hostanzahl', () => {
    expect(prefixForHosts(50)).toBe(26);
    expect(prefixForHosts(14)).toBe(28);
    expect(prefixForHosts(2)).toBe(30);
    expect(prefixForHosts(62)).toBe(26);
    expect(prefixForHosts(63)).toBe(25);
  });

  it('erkennt private Adressen nach RFC 1918', () => {
    expect(isPrivateIPv4('10.20.30.40')).toBe(true);
    expect(isPrivateIPv4('172.31.255.255')).toBe(true);
    expect(isPrivateIPv4('172.32.1.1')).toBe(false);
    expect(isPrivateIPv4('169.254.10.10')).toBe(false);
    expect(isPrivateIPv4('192.168.100.1')).toBe(true);
  });

  it('prüft Netzgleichheit', () => {
    expect(sameNetwork('192.168.1.70', '192.168.1.130', 26)).toBe(false);
    expect(sameNetwork('192.168.1.70', '192.168.1.100', 26)).toBe(true);
  });
});

describe('IPv6', () => {
  it('expandiert gekürzte Adressen', () => {
    expect(expandIPv6('2001:db8::8:800:200c:417a')).toBe('2001:0db8:0000:0000:0008:0800:200c:417a');
    expect(expandIPv6('::1')).toBe('0000:0000:0000:0000:0000:0000:0000:0001');
  });

  it('kürzt nach RFC 5952 (längste Nullfolge, Gleichstand: erste)', () => {
    expect(compressIPv6('fe80:0000:0000:0000:0204:61ff:fe9d:f156')).toBe('fe80::204:61ff:fe9d:f156');
    expect(compressIPv6('2001:0db8:0000:0000:00a1:0000:0000:0042')).toBe('2001:db8::a1:0:0:42');
    expect(compressIPv6('2001:0db8:3c00:0010:0000:0000:0000:00a5')).toBe('2001:db8:3c00:10::a5');
    expect(compressIPv6('2001:db8:0:1:1:1:1:1')).toBe('2001:db8:0:1:1:1:1:1');
  });

  it('lehnt doppelte :: ab', () => {
    expect(() => expandIPv6('2001::1::2')).toThrow();
  });

  it('klassifiziert Adresstypen', () => {
    expect(classifyIPv6('fe80::1')).toBe('Link-Local');
    expect(classifyIPv6('fd12:3456:789a::10')).toBe('Unique Local');
    expect(classifyIPv6('ff02::1')).toBe('Multicast');
    expect(classifyIPv6('::1')).toBe('Loopback');
    expect(classifyIPv6('2a01:4f8:c17:2b1::5')).toBe('Global Unicast');
    expect(classifyIPv6('2001:db8::1')).toBe('Dokumentation');
  });
});
