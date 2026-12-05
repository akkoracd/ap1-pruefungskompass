import { describe, expect, it } from 'vitest';
import { BUERO_SZENARIO, checkClientConfig, classifyIPv4, COMMANDS, FAULTS, KEY_COMMAND, parsePrefix, runCommand } from '../src/lib/lab-network';
import { BEISPIEL_NETZPLAN, berechneNetzplan, NetzplanFehler, parseVorgaenge } from '../src/lib/netzplan';
import { cellMatches, DESK_PROGRAMS } from '../src/lib/desk-check';

describe('IT-Labor: Adressen einordnen', () => {
  it('erkennt Sonderbereiche', () => {
    expect(classifyIPv4('169.254.3.4')).toBe('apipa');
    expect(classifyIPv4('172.31.255.1')).toBe('privat');
    expect(classifyIPv4('172.32.0.1')).toBe('oeffentlich');
    expect(classifyIPv4('100.64.1.1')).toBe('cgnat');
    expect(classifyIPv4('127.0.0.1')).toBe('loopback');
    expect(classifyIPv4('203.0.113.9')).toBe('dokumentation');
    expect(classifyIPv4('239.1.1.1')).toBe('multicast');
    expect(classifyIPv4('255.255.255.255')).toBe('broadcast');
    expect(classifyIPv4('256.1.1.1')).toBe('ungueltig');
  });
  it('liest Masken in beiden Schreibweisen', () => {
    expect(parsePrefix('/24')).toBe(24);
    expect(parsePrefix('255.255.255.192')).toBe(26);
    expect(parsePrefix('255.0.255.0')).toBeNull();
  });
});

describe('IT-Labor: Client-Konfiguration', () => {
  const ok = { ip: '192.168.50.30', maske: '255.255.255.0', gateway: '192.168.50.1', dns: '192.168.50.2' };
  it('akzeptiert eine korrekte Konfiguration', () => {
    const r = checkClientConfig(ok);
    expect(r.checks.filter((c) => c.level !== 'ok')).toEqual([]);
    expect([r.pingGateway, r.pingInternet, r.dnsIntern, r.dnsExtern]).toEqual([true, true, true, true]);
  });
  it('meldet Adresskonflikt mit dem Drucker', () => {
    const r = checkClientConfig({ ...ok, ip: '192.168.50.20' });
    expect(r.checks.some((c) => c.id === 'doppelt' && c.level === 'fehler')).toBe(true);
    expect(r.pingGateway).toBe(false);
  });
  it('warnt bei Adresse im DHCP-Bereich, funktioniert aber', () => {
    const r = checkClientConfig({ ...ok, ip: '192.168.50.150' });
    expect(r.checks.find((c) => c.id === 'dhcp')?.level).toBe('warnung');
    expect(r.pingInternet).toBe(true);
  });
  it('erkennt Gateway außerhalb des Subnetzes und Broadcastadresse', () => {
    expect(checkClientConfig({ ...ok, maske: '/25', ip: '192.168.50.200' }).checks.find((c) => c.id === 'gateway')?.level).toBe('fehler');
    expect(checkClientConfig({ ...ok, ip: '192.168.50.255' }).checks.some((c) => c.id === 'spezial')).toBe(true);
  });
  it('öffentlicher DNS: Internet ja, interne Namen nein', () => {
    const r = checkClientConfig({ ...ok, dns: '9.9.9.9' });
    expect(r.dnsExtern).toBe(true);
    expect(r.dnsIntern).toBe(false);
  });
  it('Szenario: belegte Adressen liegen außerhalb des DHCP-Bereichs', () => {
    expect(Object.keys(BUERO_SZENARIO.belegt).every((ip) => Number(ip.split('.')[3]) < 100)).toBe(true);
  });
});

describe('IT-Labor: Fehlersimulation', () => {
  it('liefert für jeden Fehler und Befehl eine Ausgabe', () => {
    for (const f of FAULTS) for (const c of COMMANDS) expect(runCommand(f.id, c).length, `${f.id} ${c}`).toBeGreaterThan(10);
  });
  it('Fehlerbilder sind unterscheidbar', () => {
    expect(runCommand('dhcp', 'ipconfig /all')).toContain('169.254.');
    expect(runCommand('dns', 'ping 9.9.9.9')).toContain('Empfangen = 4');
    expect(runCommand('dns', 'ping www.example.org')).toContain('nicht finden');
    expect(runCommand('gateway', 'ping 192.168.50.1')).toContain('Empfangen = 4');
    expect(runCommand('gateway', 'ping 9.9.9.9')).toContain('Zielhost nicht erreichbar');
    expect(runCommand('konflikt', 'ipconfig /all')).toContain('Duplikat');
    expect(runCommand('kabel', 'ipconfig /all')).toContain('Medium getrennt');
    expect(runCommand('maske', 'ipconfig /all')).toContain('255.255.255.128');
    for (const f of FAULTS) expect(COMMANDS).toContain(KEY_COMMAND[f.id]);
  });
});

describe('IT-Labor: Netzplan', () => {
  it('berechnet das Kapitelbeispiel korrekt', () => {
    const r = berechneNetzplan(parseVorgaenge(BEISPIEL_NETZPLAN));
    const k = Object.fromEntries(r.knoten.map((x) => [x.id, x]));
    expect(r.dauer).toBe(12);
    expect(r.kritischerPfad).toEqual(['A', 'B', 'E', 'F']);
    expect([k.C.faz, k.C.fez, k.C.saz, k.C.sez, k.C.gp, k.C.fp]).toEqual([2, 5, 3, 6, 1, 0]);
    expect([k.D.gp, k.D.fp]).toEqual([1, 1]);
    expect(k.E.faz).toBe(7);
  });
  it('erkennt Kreise und unbekannte Vorgänger', () => {
    expect(() => berechneNetzplan(parseVorgaenge('A; 1; B\nB; 1; A'))).toThrow(NetzplanFehler);
    expect(() => berechneNetzplan(parseVorgaenge('A; 1; X'))).toThrow(/gibt es nicht/);
  });
});

describe('IT-Labor: Schreibtischtest', () => {
  it('Wertetabellen stimmen mit nachgerechneten Werten überein', () => {
    const get = (id: string) => DESK_PROGRAMS.find((p) => p.id === id)!;
    expect(get('summe-ungerade').output()).toBe('9');
    expect(get('verzweigung').rows().map((r) => r.x)).toEqual([2, 4, 7, 28, 33]);
    expect(get('quersumme').rows().map((r) => r.n)).toEqual([407, 40, 4, 0]);
    expect(get('quersumme').output()).toBe('12, 4');
    expect(get('maximum').output()).toBe('11, 2');
    expect(get('bubblesort').rows().map((r) => r.tausche)).toEqual([2, 1, 1]);
    expect(get('bubblesort').rows()[0].liste).toBe('4, 7, 2, 9');
  });
  it('akzeptiert übliche Schreibweisen', () => {
    expect(cellMatches(true, 'Wahr')).toBe(true);
    expect(cellMatches(false, 'nein')).toBe(true);
    expect(cellMatches(266.67, '266,67')).toBe(true);
    expect(cellMatches('4, 7, 2, 9', '[4,7,2,9]')).toBe(true);
    expect(cellMatches(4, '')).toBe(false);
  });
});
