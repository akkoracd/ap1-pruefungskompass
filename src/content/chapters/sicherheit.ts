import type { Chapter } from '../types';

export const sicherheit: Chapter[] = [
  {
    slug: 'it-sicherheit',
    topic: 'sicherheit',
    title: 'Schutzziele, Bedrohungen & Maßnahmen',
    summary: 'Vertraulichkeit, Integrität, Verfügbarkeit, typische Angriffe, Schutzbedarf und Verschlüsselung.',
    minutes: 13,
    body: `
<h2>Die drei Schutzziele (CIA)</h2>
<table>
<thead><tr><th>Schutzziel</th><th>Bedeutung</th><th>Beispiel-Maßnahme</th></tr></thead>
<tbody>
<tr><td><b>Vertraulichkeit</b> (Confidentiality)</td><td>Nur Berechtigte können Daten lesen.</td><td>Verschlüsselung, Zugriffsrechte</td></tr>
<tr><td><b>Integrität</b> (Integrity)</td><td>Daten sind vollständig und unverändert.</td><td>Hashwerte, digitale Signatur, Protokollierung</td></tr>
<tr><td><b>Verfügbarkeit</b> (Availability)</td><td>Systeme und Daten sind nutzbar, wenn sie gebraucht werden.</td><td>RAID, USV, Backup, Redundanz</td></tr>
</tbody></table>
<p>Oft ergänzt: <b>Authentizität</b> (Echtheit, z. B. des Absenders) und <b>Verbindlichkeit</b>/Nichtabstreitbarkeit.</p>

<h2>Typische Bedrohungen</h2>
<ul>
<li><b>Phishing</b>: gefälschte E-Mails/Webseiten, um Zugangsdaten zu stehlen.</li>
<li><b>Ransomware</b>: verschlüsselt Daten und fordert Lösegeld.</li>
<li><b>Social Engineering</b>: Manipulation von Menschen (z. B. falscher „IT-Support“ am Telefon).</li>
<li><b>Trojaner, Würmer, Viren</b>: Schadsoftware mit unterschiedlicher Verbreitung.</li>
<li><b>DDoS</b>: Überlastung eines Dienstes durch sehr viele Anfragen – greift die <b>Verfügbarkeit</b> an.</li>
<li><b>Man-in-the-Middle</b>: Angreifer liest oder verändert Kommunikation unbemerkt.</li>
</ul>

<h2>Maßnahmen: technisch und organisatorisch</h2>
<table>
<thead><tr><th>Technisch</th><th>Organisatorisch</th></tr></thead>
<tbody>
<tr><td>Firewall, Virenschutz/EDR, Updates & Patches</td><td>Sicherheitsrichtlinie, Schulungen (Awareness)</td></tr>
<tr><td>Multi-Faktor-Authentifizierung (MFA)</td><td>Rollen- und Rechtekonzept, Need-to-know</td></tr>
<tr><td>Verschlüsselung (Festplatte, VPN, TLS)</td><td>Notfallplan, Vier-Augen-Prinzip</td></tr>
<tr><td>Backup, RAID, USV</td><td>Besucherregelung, Clean-Desk-Policy</td></tr>
</tbody></table>
<div class="box merke"><b>MFA</b> kombiniert mindestens zwei <b>verschiedene</b> Faktoren: <b>Wissen</b> (Passwort, PIN), <b>Besitz</b> (Smartphone, Token, Karte), <b>Inhärenz</b> (Fingerabdruck, Gesicht). Zwei Passwörter sind kein MFA!</div>

<h2>Schutzbedarfsfeststellung (BSI IT-Grundschutz)</h2>
<p>Für jedes Objekt (Anwendung, Server, Raum …) wird der Schutzbedarf je Schutzziel eingestuft: <b>normal</b>, <b>hoch</b> oder <b>sehr hoch</b> – danach, wie groß der Schaden bei einem Vorfall wäre.</p>
<ul>
<li><b>Maximumprinzip</b>: Ein Server erbt den höchsten Schutzbedarf der Anwendungen, die auf ihm laufen.</li>
<li><b>Kumulationseffekt</b>: Viele Anwendungen mit „normal“ können zusammen einen höheren Schutzbedarf ergeben.</li>
<li><b>Verteilungseffekt</b>: Ist eine Anwendung redundant verteilt, kann der Schutzbedarf eines einzelnen Servers geringer sein.</li>
</ul>

<h2>Verschlüsselung</h2>
<table>
<thead><tr><th></th><th>Symmetrisch</th><th>Asymmetrisch</th></tr></thead>
<tbody>
<tr><td>Schlüssel</td><td>ein gemeinsamer geheimer Schlüssel</td><td>Schlüsselpaar: öffentlich + privat</td></tr>
<tr><td>Tempo</td><td>schnell</td><td>langsam</td></tr>
<tr><td>Problem</td><td>sicherer Schlüsselaustausch</td><td>Echtheit des öffentlichen Schlüssels (→ Zertifikate)</td></tr>
<tr><td>Beispiele</td><td>AES</td><td>RSA, ECC</td></tr>
</tbody></table>
<p><b>Hybride Verschlüsselung</b> (z. B. TLS): asymmetrisch wird ein Sitzungsschlüssel ausgetauscht, die Daten selbst werden symmetrisch verschlüsselt.</p>
<div class="box achtung"><b>Hash ≠ Verschlüsselung</b> Ein Hash (z. B. SHA-256) ist eine Einwegfunktion – man kann ihn nicht „entschlüsseln“. Er dient zur Integritätsprüfung und zum Speichern von Passwörtern (mit Salt).</div>
<p><b>Digitale Signatur</b>: Der Absender signiert den Hash mit seinem <b>privaten</b> Schlüssel; jeder prüft mit dem <b>öffentlichen</b> Schlüssel. Das sichert Integrität und Authentizität.</p>`,
  },
  {
    slug: 'datenschutz',
    topic: 'sicherheit',
    title: 'Datenschutz (DSGVO)',
    summary: 'Personenbezogene Daten, Grundsätze, Rechte der Betroffenen, TOM, Meldepflicht und Auftragsverarbeitung.',
    minutes: 11,
    body: `
<div class="box achtung"><b>Datenschutz ≠ Datensicherheit</b> Datenschutz schützt <b>Menschen</b> (ihre Persönlichkeitsrechte). Datensicherheit schützt <b>Daten</b> allgemein vor Verlust und Manipulation – auch Daten ohne Personenbezug.</div>

<h2>Personenbezogene Daten</h2>
<p>Alle Informationen über eine <b>identifizierte oder identifizierbare</b> natürliche Person (Art. 4 DSGVO): Name, Adresse, E-Mail, IP-Adresse, Personalnummer, Standortdaten …</p>
<p><b>Besondere Kategorien</b> (Art. 9) sind besonders geschützt: Gesundheit, ethnische Herkunft, Religion, politische Meinung, Gewerkschaftszugehörigkeit, genetische und biometrische Daten, Sexualleben.</p>

<h2>Grundsätze (Art. 5 DSGVO)</h2>
<ul>
<li><b>Rechtmäßigkeit</b>, Verarbeitung nach Treu und Glauben, <b>Transparenz</b></li>
<li><b>Zweckbindung</b> – nur für den festgelegten Zweck</li>
<li><b>Datenminimierung</b> – nur so viele Daten wie nötig</li>
<li><b>Richtigkeit</b></li>
<li><b>Speicherbegrenzung</b> – löschen, wenn der Zweck entfällt</li>
<li><b>Integrität und Vertraulichkeit</b></li>
<li><b>Rechenschaftspflicht</b> – das Unternehmen muss die Einhaltung nachweisen</li>
</ul>
<p>Eine Verarbeitung braucht immer eine <b>Rechtsgrundlage</b> (Art. 6), z. B. Einwilligung, Vertrag, gesetzliche Pflicht oder berechtigtes Interesse.</p>

<h2>Rechte der Betroffenen</h2>
<table>
<thead><tr><th>Recht</th><th>Artikel</th></tr></thead>
<tbody>
<tr><td>Auskunft</td><td>Art. 15</td></tr>
<tr><td>Berichtigung</td><td>Art. 16</td></tr>
<tr><td>Löschung („Recht auf Vergessenwerden“)</td><td>Art. 17</td></tr>
<tr><td>Einschränkung der Verarbeitung</td><td>Art. 18</td></tr>
<tr><td>Datenübertragbarkeit</td><td>Art. 20</td></tr>
<tr><td>Widerspruch</td><td>Art. 21</td></tr>
</tbody></table>

<h2>Technische und organisatorische Maßnahmen (TOM, Art. 32)</h2>
<p>Unternehmen müssen die Sicherheit der Verarbeitung durch geeignete Maßnahmen sichern, z. B. <b>Pseudonymisierung und Verschlüsselung</b>, Vertraulichkeit, Integrität, Verfügbarkeit und Belastbarkeit der Systeme, schnelle Wiederherstellung nach einem Vorfall und regelmäßige Überprüfung.</p>

<h2>Pannen, Beauftragte, Dienstleister</h2>
<ul>
<li><b>Meldepflicht</b> (Art. 33): Eine Datenpanne mit Risiko für Betroffene muss <b>innerhalb von 72 Stunden</b> an die Aufsichtsbehörde gemeldet werden.</li>
<li><b>Datenschutzbeauftragter</b>: in Deutschland Pflicht, wenn in der Regel <b>mindestens 20 Personen</b> ständig mit der automatisierten Verarbeitung personenbezogener Daten beschäftigt sind (§ 38 BDSG) – oder unabhängig davon bei besonders riskanter Verarbeitung.</li>
<li><b>Auftragsverarbeitung</b> (Art. 28): Verarbeitet ein Dienstleister Daten im Auftrag (Cloud, Hosting, externe IT), ist ein <b>AV-Vertrag</b> nötig.</li>
<li><b>Bußgelder</b>: bis zu 20 Mio. € oder 4 % des weltweiten Jahresumsatzes – je nachdem, was höher ist.</li>
</ul>

<h2>Anonymisierung vs. Pseudonymisierung</h2>
<p><b>Pseudonymisiert</b>: Der Personenbezug kann mit Zusatzwissen (z. B. Zuordnungstabelle) wiederhergestellt werden → bleibt personenbezogen. <b>Anonymisiert</b>: Kein Personenbezug mehr möglich → DSGVO gilt nicht mehr.</p>`,
  },
  {
    slug: 'datensicherung',
    topic: 'sicherheit',
    title: 'Datensicherung (Backup)',
    summary: 'Voll-, inkrementelle und differenzielle Sicherung, Generationenprinzip, 3-2-1-Regel, RPO/RTO.',
    minutes: 10,
    body: `
<h2>Die drei Sicherungsarten</h2>
<table>
<thead><tr><th>Art</th><th>Was wird gesichert?</th><th>Sicherung</th><th>Wiederherstellung</th></tr></thead>
<tbody>
<tr><td><b>Vollsicherung</b></td><td>alle Daten</td><td>langsam, viel Platz</td><td>einfach: nur 1 Sicherung</td></tr>
<tr><td><b>Differenziell</b></td><td>alle Änderungen seit der letzten <b>Vollsicherung</b></td><td>wächst von Tag zu Tag</td><td>Vollsicherung + <b>letzte</b> differenzielle</td></tr>
<tr><td><b>Inkrementell</b></td><td>alle Änderungen seit der letzten <b>Sicherung (egal welcher)</b></td><td>schnell, wenig Platz</td><td>Vollsicherung + <b>alle</b> Inkremente der Reihe nach</td></tr>
</tbody></table>
<div class="box beispiel"><b>Beispiel</b> Vollsicherung am Sonntag, danach täglich eine Sicherung. Am Donnerstagmorgen fällt der Server aus.<br>
Differenziell: Vollsicherung (So) + Sicherung vom <b>Mittwoch</b> → 2 Sicherungen.<br>
Inkrementell: Vollsicherung (So) + Mo + Di + Mi → <b>4 Sicherungen</b>.</div>

<h2>Generationenprinzip (Großvater – Vater – Sohn)</h2>
<p>Sicherungsmedien werden rotierend wiederverwendet: <b>Söhne</b> = tägliche Sicherungen, <b>Väter</b> = wöchentliche, <b>Großväter</b> = monatliche. So kann man auch auf ältere Stände zurückgreifen.</p>

<h2>3-2-1-Regel</h2>
<div class="formel">3 Kopien der Daten · auf 2 verschiedenen Medientypen · 1 Kopie außer Haus (offsite)</div>
<p>Gegen Ransomware hilft zusätzlich eine <b>Offline-</b> oder <b>unveränderliche (immutable)</b> Kopie, die ein Angreifer nicht erreichen kann.</p>

<h2>RPO und RTO</h2>
<ul>
<li><b>RPO</b> (Recovery Point Objective): Wie viel Datenverlust ist maximal erlaubt? Bestimmt, <b>wie oft</b> gesichert wird. RPO 4 h → mindestens alle 4 Stunden sichern.</li>
<li><b>RTO</b> (Recovery Time Objective): Wie lange darf die Wiederherstellung maximal dauern?</li>
</ul>

<h2>Backup oder Archivierung?</h2>
<p>Ein <b>Backup</b> ist eine Kopie für die Wiederherstellung nach Verlust. Eine <b>Archivierung</b> speichert Daten langfristig und unveränderbar, oft wegen gesetzlicher <b>Aufbewahrungsfristen</b> (z. B. Buchungsbelege).</p>
<div class="box merke"><b>Merke</b> Ein Backup ist erst gut, wenn die <b>Wiederherstellung getestet</b> wurde. Backups regelmäßig prüfen und dokumentieren!</div>`,
  },
];
