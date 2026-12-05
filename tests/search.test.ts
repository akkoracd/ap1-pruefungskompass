import { describe, expect, it } from 'vitest';
import { mdxToPlainText, normalize, search, tokenize, type SearchDoc } from '../src/lib/search';

const docs: SearchDoc[] = [
  { type: 'kapitel', title: 'IPv4-Adressierung und Subnetting', url: '/lernen/subnetting-ipv4', text: 'Die Subnetzmaske trennt Netzanteil und Hostanteil. Broadcastadresse …' },
  { type: 'abkuerzung', title: 'DHCP', url: '/abkuerzungen#dhcp', text: 'Dynamic Host Configuration Protocol', keywords: 'dhcp' },
  { type: 'kapitel', title: 'DHCP und DNS', url: '/lernen/dhcp-und-dns', text: 'DHCP verteilt IP-Adressen. DORA: Discover, Offer, Request, Acknowledge.' },
  { type: 'glossar', title: 'Schutzbedarf', url: '/glossar#schutzbedarf', text: 'Einschätzung, welcher Schaden bei Verletzung der Schutzziele entstehen kann.' },
  { type: 'port', title: 'Port 443 – HTTPS', url: '/ports#443', text: 'HTTP über TLS', keywords: '443 https tls' },
];

describe('Suche', () => {
  it('normalisiert Umlaute und tokenisiert', () => {
    expect(normalize('Größe Übertragung')).toBe('groesse uebertragung');
    expect(tokenize('Was ist DHCP?')).toEqual(['was', 'ist', 'dhcp']);
    expect(tokenize('192.168.1.0/24')).toEqual(['192.168.1.0/24']);
  });

  it('entfernt MDX-Bestandteile', () => {
    const t = mdxToPlainText("import X from 'y';\n## Überblick\n<Callout type=\"merke\">**Wichtig** ist `code`.</Callout>\n<svg><text>weg</text></svg>");
    expect(t).toBe('Überblick Wichtig ist code .');
  });

  it('findet Kapitel vor Aufgaben und gewichtet Titel', () => {
    const r = search(docs, 'DHCP');
    expect(r[0].doc.url).toBe('/abkuerzungen#dhcp');
    expect(r.map((h) => h.doc.url)).toContain('/lernen/dhcp-und-dns');
  });

  it('verknüpft Suchwörter mit UND und erkennt Präfixe sowie Umlaute', () => {
    expect(search(docs, 'subnetz broadcast')).toHaveLength(1);
    expect(search(docs, 'schaeden schutzziele')).toHaveLength(0);
    expect(search(docs, 'schäden')).toHaveLength(0);
    expect(search(docs, 'Schaden')[0].doc.title).toBe('Schutzbedarf');
    expect(search(docs, '443')[0].doc.type).toBe('port');
  });

  it('zeigt jede Ziel-URL nur einmal', () => {
    const withTopic: SearchDoc[] = [...docs, { type: 'thema', title: 'DHCP', url: '/lernen/dhcp-und-dns', text: 'DORA-Ablauf, Lease, Reservierung' }];
    const r = search(withTopic, 'dhcp');
    expect(r.filter((h) => h.doc.url === '/lernen/dhcp-und-dns')).toHaveLength(1);
  });

  it('filtert nach Typ und liefert Textausschnitte', () => {
    const r = search(docs, 'dora', { types: ['kapitel'] });
    expect(r).toHaveLength(1);
    expect(r[0].snippet).toContain('DORA');
  });
});
