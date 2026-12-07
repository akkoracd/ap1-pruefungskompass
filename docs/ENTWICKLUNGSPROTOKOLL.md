# Entwicklungsprotokoll

Kurze Zusammenfassungen jeder abgeschlossenen Entwicklungsphase. Neueste Einträge oben.

---

## Version 0.4.2 – Veröffentlichung auf Render (07.12.2026)

**1. Was wurde verbessert?** Die Website ist für kostenloses Hosting auf Render vorbereitet (`render.yaml`): Build aus GitHub, kostenlose Adresse `ap1-pruefungskompass.onrender.com`, automatische Neuveröffentlichung bei jedem Push auf `main`.

**2. Was ist neu?** Render-Blueprint mit Node 22, Build `npm ci && npm run verify` (Tests vor jeder Veröffentlichung), Sicherheits-Headern, langem Caching für `/_astro/*` und Build-Filter (Änderungen nur an Doku oder PC-Version lösen keinen Build aus). Anleitung in der README.

**3. Welche Tests wurden bestanden?** Build exakt wie auf Render mit `SITE_URL=https://ap1-pruefungskompass.onrender.com`: 97 + 7 Unit-Tests, 122 Seiten; robots.txt, Sitemap und Canonical-Links zeigen auf die Render-Adresse.

**4. Was ist noch offen?** Den Blueprint einmalig im Render-Dashboard anlegen (Anmeldung mit GitHub nötig). Die Netlify-Konfiguration bleibt als Alternative erhalten.

---

## Version 0.4.1 – Kapitel Beschaffungsprozess (07.12.2026)

**1. Was wurde verbessert?**
- Neues Kapitel **„Beschaffungsprozess – von der Bedarfsmeldung bis zur Zahlung“** (Bereich Wirtschaft) auf Grundlage einer Vorlage von Akif, fachlich geprüft und um sechs Schritte erweitert.
- Präzisiert gegenüber der Vorlage: Die Untersuchungs- und Rügepflicht gilt nur beim beiderseitigen Handelskauf (§ 377 HGB); der Käufer muss zahlen **und** abnehmen (§ 433 Abs. 2 BGB); Bindefristen ohne Fristangabe (§ 147 BGB); abweichende Bestellung = neuer Antrag (§ 150 BGB).
- Das Kapitel *Vertragsarten* verweist auf das neue Kapitel; die Navigation „Nächstes Kapitel“ bricht lange Titel jetzt auf schmalen Bildschirmen um (vorher horizontales Scrollen).

**2. Was ist neu?**
- 14 Schritte in drei Phasen mit Beleg und Rechtswirkung je Schritt, Grafik, Gegenüberstellung der zwei Wege zum Kaufvertrag (verbindliches Angebot oder Katalog/Onlineshop).
- Zusätzliche Schritte: Bezugsquellen ermitteln, Angebotsvergleich, Bestellüberwachung, Wareneingangsprüfung und Mängelrüge, Rechnungsprüfung (sachlich, rechnerisch, formell), Inventarisierung, Ablage mit Aufbewahrungsfristen (seit 2025: Rechnungen 8, Geschäftsbriefe 6, Bücher 10 Jahre).
- Interaktive Übung „Schritte ordnen“ (neue Komponente `ProcessSorter`, per Tastatur bedienbar).
- 10 neue Aufgaben (u. a. Vertragsschluss, abweichende Bestellung, Freizeichnungsklauseln, Eigentumsvorbehalt, Freitext Rechnungsprüfung) und 7 neue Karteikarten; neues Thema `beschaffungsprozess` im Katalog.

**3. Welche Tests wurden bestanden?**
- 97 Unit-Tests (alle Musterlösungen erreichen die volle Punktzahl, Freitext-Hinweise ≥ 75 %), Typprüfung ohne Fehler, Build mit 122 Seiten.
- 76 Browser-Tests (3 neu für das Kapitel und die Reihenfolge-Übung; Kapitel ohne horizontales Scrollen auf 390 px).

**4. Was ist noch offen?**
- Eine Übungsprüfung mit einem Beschaffungsszenario könnte das Thema zusätzlich abdecken.

---

## Version 0.4 – Rechentrainer und PC-Version (05.12.2026)

**1. Was wurde verändert?**
- Die beiden eigenständigen Trainer **„IPv4 & Subnetting“** und **„Dateneinheiten umrechnen“** sind jetzt Teil der Plattform.
- Neue Seiten: `/trainer` (Übersicht mit Statistik je Aufgabentyp), `/trainer/subnetting`, `/trainer/dateneinheiten`.
- Die Trainer laufen eingebettet (iframe, gleiche Herkunft), übernehmen Farben, Schrift (IBM Plex) und Hell/Dunkel der Plattform – auch live beim Umschalten.
- Vorauswahl per Adresse, z. B. `/trainer/subnetting?typ=vlsm`, `/trainer/dateneinheiten?modus=pruefung`.
- Ein früherer Neuaufbau (v1.0, Vite) wurde verworfen; er liegt im Branch `v1-neuaufbau`.

**2. Neue Funktionen**
- **Lernstand:** eigener Abschnitt „Rechentrainer“ mit Quote je Aufgabentyp bzw. Schwierigkeit und Prüfungsmodus-Verlauf. Export, Import und Zurücksetzen schließen die Trainer ein (`trainers` im Export, rückwärtskompatibel).
- **Verweise:** Navigation (Trainieren → Rechentrainer), Startseite, Kapitel „Subnetting“ und „Speichereinheiten“ (Hinweis oben + Schaltfläche unten), IT-Labor-Station Subnetting, Volltextsuche.
- **PC-Version für Windows:** `IT-Pruefungskompass.exe` (Go, ca. 20 MB) enthält die komplette Website, startet einen Server nur für diesen PC (127.0.0.1:47321) und öffnet die App als eigenes Edge-/Chrome-Fenster mit eigenem Profil. Das Programm beendet sich selbst ca. 3 Minuten nach dem Schließen des letzten Fensters. Programmsymbol aus dem Favicon.

**3. Lerninhalte**
- Keine neuen Kapitel. Die Trainer ergänzen die Kapitel „Subnetting mit IPv4“ und „Speichereinheiten und Übertragung“ um unbegrenzt viele Übungsaufgaben.

**4. Tests**
- 6 neue Unit-Tests (insgesamt 97): Konfiguration, unveränderte Kernlogik gegenüber dem Original, 300 Zufallsaufgaben Dateneinheiten und 200 Subnetting-Aufgaben gegen die eigene Musterlösung, robustes Lesen sowie Export/Import der Statistik.
- 11 neue Browser-Tests (insgesamt 73): Übersicht, Vorauswahl, Einbettung, Lösen, Speichern, Hell/Dunkel, Prüfungsmodus, Lernstand, Export, Kapitelverweis, Smartphone-Breite.
- Alle 73 Browser-Tests bestehen auch gegen den Server der PC-Version.
- Typprüfung ohne Fehler, Build mit 121 Seiten.

**5. Offen**
- Die `.exe` wurde unter Linux gebaut und geprüft (Ressourcen, Fenster-Subsystem), aber noch nicht auf einem echten Windows-PC gestartet.
- Das Programm ist nicht signiert → Windows-SmartScreen-Hinweis beim ersten Start.

**6. Als Nächstes**
- Test der PC-Version unter Windows 10/11.
- Weitere Rechentrainer (Übertragungszeit, Stromkosten/USV, Nutzwertanalyse) nach demselben Muster.

---

## Version 0.3 – Phase 7: Gesamtprüfung und Dokumentation (01.12.2026)

**1. Was wurde verbessert?**
- Die Suche findet jetzt auch Labor-Stationen, Karteikarten, Lernplan und Themen-Radar. Der Suchindex wurde dafür gekürzt (Kapiteltext auf 6.000 Zeichen), um die Ladegröße im Rahmen zu halten (rund 180 KB komprimiert, nur auf der Suchseite).
- Die Seite „Über das Projekt“ nennt die beiden externen Quellen mit Hinweis, wofür sie genutzt wurden.
- README, `ARCHITEKTUR.md` und `INHALTE-ERSTELLEN.md` beschreiben die neuen Module, Karteikarten, Labor-Stationen und Freitext-Regeln. Version 0.3.0.

**2. Was ist neu (v0.3 insgesamt)?**
- Quellenanalyse und Themen-Radar · Freitext-Training · 20 neue Kapitel (jetzt 48) · 241 Aufgaben · IT-Labor mit 11 Stationen · 208 Karteikarten mit Leitner-System · persönlicher Lernplan.

**3. Welche Tests wurden bestanden?**
- Typprüfung ohne Fehler, 91 Unit-Tests in 12 Dateien, 62 Browser-Tests (inkl. 390 px Smartphone-Breite für alle neuen Seiten), Build mit 118 Seiten, keine JavaScript-Fehler.
- Alle Rechenwerte der neuen Kapitel, Aufgaben und Karten wurden vor dem Eintragen nachgerechnet (Python, SQL mit SQLite); Netzplan, Schreibtischtest und Leitner-Logik sind zusätzlich durch Tests abgesichert.

**4. Was ist noch offen?**
- Kapitel zu Teamarbeit, Webtechnik und Marketing (in der Auswertung selten bzw. mit wenigen Punkten).
- Eine vierte Übungsprüfung mit den neuen Schwerpunkten (ERM, Schreibtischtest, UML, Kalkulation).
- Freitext bleibt selbst bewertet; die automatische Bewertung ist bewusst nur ein Begriffshinweis.

---

## Version 0.3 – Phase 6: Persönlicher Prüfungsvorbereitungsplan (01.12.2026)

**1. Was wurde verbessert?**
- Die geschätzte Lernzeit je Kapitel ist realistischer: gründliches Durcharbeiten (90 Wörter pro Minute) plus 25 Minuten für Wissensabfrage und Karteikarten (vorher 180 Wörter pro Minute plus 15 Minuten).
- Die Startseite stellt Lernplan, Karteikarten und IT-Labor unter „Systematisch vorbereiten“ vor.

**2. Was ist neu?**
- Seite **/lernplan**: Prüfungsdatum, Lerntage (Wochentage) und Lernzeit pro Tag eingeben – der Plan entsteht sofort und wird bei jedem Aufruf aus dem aktuellen Lernstand neu berechnet.
  - **Priorität** je Kapitel wie im Themen-Radar: 55 % Prüfungsgewicht, 45 % eigener Lernbedarf; markierte und schwache Kapitel rücken nach vorn, abgeschlossene fallen heraus, teilweise bearbeitete brauchen weniger Zeit.
  - **Wiederholungen:** jedes Kapitel etwa eine Woche nach dem Lernen erneut (Wissensabfrage und Karteikarten), dazu täglich 15 Minuten fällige Karteikarten.
  - **Übungsprüfungen** bei etwa 50 %, 75 % und am vorletzten Lerntag (noch nicht bearbeitete zuerst); der letzte Lerntag bleibt für den Abschluss ohne neuen Stoff.
  - Restzeit wird mit dem Prüfungsmix im Lernmodus gefüllt.
  - **Fortschritt:** Kapitel abgeschlossen, Tage und Lerntage bis zur Prüfung, Abhaken der heutigen Aufgaben, Wochenansicht, Druckansicht.
  - Reicht die Zeit nicht, nennt der Plan die nicht eingeplanten Kapitel und die nötige Lernzeit pro Tag.
- Alles lokal im Browser, ohne Konto; Teil von Export und Import.

**3. Welche Tests wurden bestanden?**
- 91 Unit-Tests (7 neu: Lerntage, Reihenfolge nach Priorität, Tageslimit, Übungsprüfungen, Wiederholungsabstand, zu wenig Zeit, ungültige Eingaben).
- 62 Browser-Tests (4 neu für den Lernplan; Lernplan und Karteikarten auch auf 390 px ohne horizontales Scrollen).

**4. Was ist noch offen?**
- Prüfungstermine werden nicht vorgeschlagen, weil die IHK sie regional bekannt gibt – der Plan verlangt die Eingabe.
- Lernzeiten sind Schätzungen aus der Textlänge.

---

## Version 0.3 – Phase 5: Karteikarten mit Wiederholungssystem (01.12.2026)

**1. Was wurde verbessert?**
- Jedes Kapitel verlinkt jetzt im Bereich „Wiederholen“ auf seine Karteikarten und – falls vorhanden – auf die passende Station im IT-Labor.
- Die Seite *Lernstand* zeigt gelernte und fällige Karten sowie den Status des Lernplans. Karten und Plan sind Teil von Export und Import (der Lernstand bleibt abwärtskompatibel, alte Exporte funktionieren weiter).

**2. Was ist neu?**
- Seite **/karteikarten** mit **208 Karten**: 140 eigens geschriebene Prüfungskarten mit ausführlichen Antworten (mindestens zwei je Kapitel) und 68 Begriffskarten, die automatisch aus dem Glossar entstehen und einem Kapitel zugeordnet werden.
- **Leitner-System mit 5 Fächern:** „Gewusst“ → ein Fach weiter (Abstände 1, 2, 4, 9, 21 Tage), „Unsicher“ → morgen wieder, „Nicht gewusst“ → zurück in Fach 1 und in derselben Runde noch einmal. In jeder Runde kommen zuerst fällige Karten (niedriges Fach und häufig falsch zuerst), dann höchstens 10 neue.
- Auswahl nach Bereich, Kapitel, „nur schwierige Karten“ oder „als schwierig markierte Kapitel“; Tastatursteuerung (Leertaste, 1–3); am Ende eine Zusammenfassung mit Kapiteln zum Nachlesen.
- Alle Karten stehen zusätzlich als aufklappbare Liste auf der Seite (lesbar ohne JavaScript und für Suchmaschinen).

**3. Welche Tests wurden bestanden?**
- 84 Unit-Tests (8 neu: Kartendaten, Fächerwechsel, Fälligkeit über Monatsgrenzen, Zusammenstellung der Runde, erneutes Einreihen).
- 58 Browser-Tests (5 neu: Runde starten, Antwort aufdecken, Bewertung speichern, Kapitel-Link). Build mit 117 Seiten.

**4. Was ist noch offen?**
- Die Glossarkarten sind kürzer als die eigenen Karten; sie dienen zum Festigen von Begriffen.
- Synchronisation zwischen Geräten gibt es weiterhin nur über Export und Import.

---

## Version 0.3 – Phase 4: Interaktives IT-Labor (01.12.2026)

**1. Was wurde verbessert?**
- Die vorhandenen interaktiven Elemente (Subnetting-Trainer, IPv6-Werkzeug, Firewall-Simulator, OSI-Explorer, Paketreise, RAID-Vergleich, Sicherungs-Zeitleiste) sind jetzt zusätzlich als Stationen im Labor erreichbar – mit Anleitung und passenden Kapiteln.
- Neue Navigationsgruppe **„Trainieren“** (Lernplan, Karteikarten, IT-Labor, Lernstand); Footer liest die Gruppen jetzt über ihren Namen statt über die Position.

**2. Was ist neu?**
- Seite **/labor** mit 11 Stationen in drei Gruppen, jede Station unter **/labor/…**:
  - *Netzwerk konfigurieren*: statische IPv4-Konfiguration gegen einen Adressplan prüfen (Netz, Maske, Netz-/Broadcastadresse, Adresskonflikt, DHCP-Bereich, Gateway, DNS) mit simulierten ping- und nslookup-Ergebnissen.
  - *IPv4 und IPv6 üben*: Adressen einordnen (privat, APIPA, Loopback, CGNAT, Multicast, Dokumentation) mit Kurztest.
  - *DHCP und DNS verstehen*: DORA und DNS-Auflösung Schritt für Schritt mit Adressen und Paketinhalten.
  - *Netzwerkfehler simulieren*: sechs Fehlerbilder (Kabel, DHCP/APIPA, Gateway, DNS, Maske, Adresskonflikt), sieben Befehle mit vereinfachten Windows-Ausgaben, Diagnose mit Rückmeldung.
  - *Hardwarekomponenten*: schematisches Mainboard mit 14 Bauteilen, Erkunden- und Suchspiel-Modus.
  - *Schreibtischtest*: fünf Programme, Wertetabelle wird Zelle für Zelle geprüft.
  - *Netzplan*: FAZ/FEZ/SAZ/SEZ/GP/FP selbst rechnen und prüfen oder Lösung mit Vorgangsknoten anzeigen; eigene Projekte möglich, Fehler wie Kreise werden erkannt.
- Alles läuft ohne Hardware, ohne Anmeldung und ohne externe Dienste; neue Logik in `src/lib/lab-network.ts`, `netzplan.ts`, `desk-check.ts`.

**3. Welche Tests wurden bestanden?**
- 76 Unit-Tests (14 neu: Adressklassen, Konfigurationsprüfung, Fehlerausgaben, Netzplan inkl. Kreiserkennung, Wertetabellen gegen nachgerechnete Werte).
- 53 Browser-Tests (8 neu für das Labor; 8 Laborseiten zusätzlich ohne horizontales Scrollen auf 390 px). Alle Stationen per Screenshot geprüft, keine JavaScript-Fehler.

**4. Was ist noch offen?**
- Die Befehlsausgaben sind bewusst vereinfacht und nur für Windows nachgebildet.
- Laborergebnisse fließen noch nicht in den Lernstand ein (bewusst: das Labor ist zum Ausprobieren gedacht).

---

## Version 0.3 – Phase 3: Fehlende Lernkapitel nach Prüfungsrelevanz (01.12.2026)

**1. Was wurde verbessert?**
- Die Lücken aus `docs/THEMENANALYSE.md` sind geschlossen: **20 neue Kapitel** (jetzt 48), priorisiert nach Punkten in der externen Auswertung.
- Jedes neue Kapitel folgt dem bekannten Aufbau (Überblick bis Zusammenfassung), verweist auf den Themen-Radar und hat am Ende eine Wissensabfrage mit mindestens fünf Aufgaben. Das gilt jetzt für **alle 48 Kapitel** (vorher hatten einige nur 2–4 Aufgaben).
- Das Kapitel *Schutzziele und Schutzbedarf* wurde um den IT-Grundschutz (BSI-Standards 200-1 bis 200-4, Ablauf der Standard-Absicherung) ergänzt; das Einstiegskapitel *Kontrollstrukturen, Pseudocode und SQL* verweist auf die neuen Vertiefungen.

**2. Was ist neu?**
- Softwareentwicklung und Datenbanken: *ER-Modell und Normalisierung*, *SQL (JOIN, GROUP BY, DML)*, *Schreibtischtest und Algorithmen*, *Struktogramm, PAP und Pseudocode*, *UML (Use-Case, Klassen, Aktivität)*, *PowerShell, Active Directory und Gruppenrichtlinien*.
- Projekt und Qualität: *Projektziele, Lasten- und Pflichtenheft*, *Qualitätssicherung, Tests, Abnahme und Rollout*, *Change Management*.
- Wirtschaft: *Handelskalkulation, Stundensatz und Rechnungsprüfung*, *Kauf, Leasing, Miete – Kostenvergleich, Amortisation und Zinsen*, *Märkte, Unternehmensformen und Vollmachten*.
- Technik und Sicherheit: *Netzwerkkonfiguration und Fehlersuche*, *Endpoint-Security, Härtung und Logging*, *Geräteklassen, Schnittstellen und Peripherie*, *Zahlensysteme, Zeichencodierung, Kompression*, *Künstliche Intelligenz*, *Ergonomie, Remotearbeit, Barrierefreiheit und Green IT*.
- Kommunikation: *Präsentieren, Schulungen planen und E-Mails formulieren*, *Englisch im IT-Alltag*.
- **122 neue Aufgaben** (jetzt 241, davon 33 Freitextaufgaben mit erwarteten Inhalten, Kriterien und typischen Fehlern), u. a. vier zum Netzplan mit Puffern und kritischem Pfad.

**3. Welche Tests wurden bestanden?**
- Alle Rechenwerte wurden vor dem Eintragen mit Python nachgerechnet, SQL-Ergebnisse mit SQLite geprüft.
- 62 Unit-Tests: jede Musterlösung ergibt die volle Punktzahl, jede Freitext-Musterlösung trifft mindestens 75 % der Begriffshinweise, alle Themen-IDs existieren.
- 45 Browser-Tests, Typprüfung ohne Fehler, Build mit 104 Seiten. Alle neuen Grafiken wurden per Screenshot kontrolliert (dabei drei Überlappungen behoben).

**4. Was ist noch offen?**
- Weniger geprüfte Themen der Liste „Mögliche Themen“ (Teamarbeit, Internet/Webtechnik, Marketing) haben noch kein eigenes Kapitel.
- Die bisherigen drei Übungsprüfungen bleiben unverändert; die neuen Aufgaben sind über Kapitel, Aufgabensammlung und Lernmodus nutzbar.

---

## Version 0.3 – Phase 2: Freitext-Training (01.12.2026)

**1. Was wurde verbessert?**
- Alle 21 offenen Aufgaben haben jetzt Aufgabenstellung, **erwartete Inhalte**, Musterlösung, **Bewertungskriterien mit Punktverteilung** und **typische Fehler**.
- Nach „Musterlösung anzeigen“ steht die eigene Antwort direkt neben der Musterlösung (auf dem Handy untereinander).
- Gilt in Kapiteln, im Lernmodus und in den Übungsprüfungen.

**2. Was ist neu?**
- **Transparenter Begriffshinweis:** Zu jedem Kriterium sind Fachbegriffe hinterlegt. Die Seite zeigt je Kriterium, ob ein passender Begriff in der Antwort vorkommt, und nennt eine Orientierungspunktzahl.
- Der Hinweis kann als Vorschlag übernommen werden, die Häkchen bleiben aber änderbar. Die Punkte vergibt immer die lernende Person; das Ergebnis bleibt als „selbst bewertet“ gekennzeichnet.
- Unter „Wie funktioniert der automatische Hinweis?“ steht offen, was der Abgleich nicht kann: Er erkennt keine richtigen Antworten mit anderen Worten und keine falschen Aussagen mit richtigen Begriffen.
- Das Datenformat verlangt die neuen Angaben für jede neue Freitextaufgabe, sonst bricht der Build ab.

**3. Welche Tests wurden bestanden?**
- 62 Unit-Tests (5 neu), u. a.: Umlaute und Groß-/Kleinschreibung beim Begriffsabgleich, zu kurze Antworten werden nicht ausgewertet, und jede Musterlösung erfüllt mindestens 75 % der Begriffshinweise. Letzteres prüft, ob die hinterlegten Begriffe sinnvoll sind.
- 45 Browser-Tests (4 neu für den Freitext-Vergleich).

**4. Was ist noch offen?**
- Eine echte inhaltliche Bewertung von Freitext ist ohne Prüfende (oder eine KI mit Kosten und Datenschutzfragen) nicht seriös möglich und bleibt bewusst weg.

---

## Version 0.3 – Phase 1: Quellenanalyse und AP1-Themen-Radar (01.12.2026)

**1. Was wurde verbessert?**
- Beide vom Auftraggeber genannten Quellen (IT-Berufe-Podcast: Themenliste und Auswertung von 11 AP1-Prüfungen) wurden ausgewertet und mit dem Themenkatalog verglichen. Ergebnis und Prioritätenliste: `docs/THEMENANALYSE.md`.
- Themenkatalog um 20 Themen erweitert (u. a. Schreibtischtest, Normalisierung, SQL-JOIN, UML-Diagramme, Stundensatz, Amortisation, KI, Englisch, Ergonomie, Endpoint-Security), damit jedes ausgewertete Einzelthema zugeordnet werden kann.
- Jedes Kapitel zeigt jetzt oben, wie oft seine Themen bisher in der AP1 vorkamen – mit dem Hinweis, dass es sich um eine externe Auswertung handelt.

**2. Was ist neu?**
- Seite **AP1-Themen-Radar** (`/ap1/themen-radar`):
  - Datenbasis immer sichtbar: 11 Prüfungen, Herbst 2021 bis Herbst 2026, Quelle, Stand, Abrufdatum, Methodik und Einschränkungen.
  - Balkendiagramm mit Umschalter: Häufigkeit, Punkte gesamt, Punkte je Prüfung, eigener Stand.
  - Streudiagramm „Häufigkeit gegen Punkte“ und Heatmap mit aufklappbaren Einzelthemen und Kapiteln.
  - Tabelle aller 131 Einzelthemen mit Filter und Sortierung.
  - „Als Nächstes lernen“: Reihenfolge aus Prüfungsgewicht (55 %) und eigenem Lernbedarf (45 %), jeweils mit Begründung.
- Die drei Ebenen (Prüfungshäufigkeit, Prüfungspunkte, persönlicher Stand) werden getrennt dargestellt. Die bisherige Seite „Themengewichtung“ bleibt unverändert und vermischt nichts.
- Externe Zahlen liegen unverändert in `src/data/extern/ap1-themenauswertung.json` und werden beim Build geprüft.

**3. Welche Tests wurden bestanden?**
- 57 Unit-Tests (9 neu: Datenbasis, Plausibilität 1.097 von 1.100 Punkten, Zuordnung zu Kapiteln, Prioritäten, Begründungen).
- 41 Browser-Tests (6 neu für den Radar, auch auf 390 px Breite ohne horizontales Scrollen).
- Typprüfung ohne Fehler, Build mit 84 Seiten.

**4. Was ist noch offen?**
- Für viele prüfungsstarke Themen fehlen noch Kapitel (ERM, Schreibtischtest, UML, Kalkulation …) – folgt in Phase 3.
- Nicht überprüfbar: ob die externe Auswertung Prüfungen aus Baden-Württemberg enthält. Das steht als Einschränkung auf der Seite.

---

## Version 0.2 – Phase 5: Tests, Fehlerbehebung, Dokumentation (01.12.2026)

**1. Was wurde verändert?**
- Browser-Tests sind jetzt Teil des Projekts (`tests/e2e/browser.mjs`, Befehl `npm run test:e2e`).
- **Zwei Fehler gefunden und behoben:**
  1. Auf Smartphones verbreiterten Tabellen in Aufgabentexten (z. B. Netzplan-Vorgaben) die Seite. Sie haben jetzt einen eigenen Scrollbereich.
  2. Die Suche zeigte dasselbe Kapitel mehrfach, wenn auch zugehörige Themen darauf verwiesen. Gleiche Ziele erscheinen jetzt nur einmal.
- README, Architektur- und Inhaltsanleitung aktualisiert; Version 0.2.0.

**2. Neue Funktionen**
- Keine; Fokus auf Qualität.

**3. Lerninhalte**
- Keine neuen Inhalte in dieser Phase.

**4. Tests (alle bestanden)**
- 48 Unit-Tests (Netzwerk, Bewertung, Statistik, Daten, Lernlogik, Suche, Firewall).
- 35 Browser-Tests, u. a.: alle 82 Seiten laden; Werkzeuge rechnen richtig; Teilpunkte; Wissensabfrage und Kapitelstatus; Markieren; Lernstand erkennt Stärken, Schwächen und Empfehlungen; Lernmodus (Prüfungsmix, Wiederholung, markierte Kapitel); Übungsprüfung 3 komplett mit 100/100 und Note 1; Suche; Port-Filter; Rechenaufgaben; Tastenkürzel; kein horizontales Scrollen auf 390 px Breite; keine JavaScript-Fehler.
- Typprüfung ohne Fehler, Build mit 83 Seiten.

**5. Offen**
- 139 Katalogthemen ohne eigenes Kapitel (siehe Themenübersicht, „Kapitel in Vorbereitung“).
- Freitextaufgaben werden selbst bewertet.
- Statistik bleibt leer, bis Metadaten echter Prüfungen erfasst werden.

**6. Als Nächstes (Vorschlag für Version 0.3)**
- Weitere Kernkapitel nach Prüfungsrelevanz: Betriebssysteme und Benutzerverwaltung/Active Directory, Projektphasen und Vorgehensmodelle, Qualitätsmanagement, Lastenheft/Pflichtenheft, Abnahme und Dokumentation, Netzwerkdiagnose, IT-Grundschutz im Detail, ER-Modell.
- Je Kapitel 4–6 Aufgaben, eine vierte Übungsprüfung.

---

## Version 0.2 – Phase 4: Suche, Nachschlagen und Oberfläche (01.12.2026)

**1. Was wurde verändert?**
- **Navigation neu gegliedert** nach Absicht statt nach Seiten: Themen, Lernmodus, Aufgaben, Simulation, Menü „AP1“ (Übersicht, Archiv, Themengewichtung) und Menü „Nachschlagen“. Grund: Sieben gleichrangige Punkte ließen keinen Platz für Lernmodus und Suche; selten genutzte Seiten (Archiv, Statistik) stehen jetzt im Untermenü. Untermenüs schließen sich gegenseitig, mit Escape und bei Klick außerhalb.
- **Lesbarkeit von Kapiteln:** Absätze auf ca. 70 Zeichen Zeilenlänge begrenzt; Tabellen mit Zebrastreifen und hervorgehobener erster Spalte; Code in Tabellen darf umbrechen; Silbentrennung nur auf Smartphones (lange deutsche Komposita), nie in Tabellen und interaktiven Elementen.
- Themenübersicht und Bereichsseiten zeigen den Status jedes Kapitels (z. B. „Abgeschlossen“).
- **Performance:** Aufgabenbibliothek und Rechenaufgaben nutzen `content-visibility`, damit der Browser nicht sichtbare Aufgaben nicht vorab zeichnet.
- Startseite verweist auf Lernmodus und neue Kapitel.

**2. Neue Funktionen**
- **Volltextsuche** über Kapitel, Themen, Aufgaben, Glossar, Abkürzungen, Formeln, Ports und wichtige Seiten (`/suche`, Suchfeld in der Kopfzeile, Taste `/`). Eigene Umsetzung ohne zusätzliche Bibliothek: Umlaute werden vereinheitlicht, mehrere Wörter werden UND-verknüpft, Wortanfänge genügen, Treffer werden hervorgehoben und nach Typ filterbar.
- **Ports und Protokolle** (`/ports`): 30 Ports mit Transportprotokoll, Zweck und sicherer Alternative, filterbar („Prüfungsklassiker“, „unverschlüsselt“), plus Protokolle ohne Port mit OSI-Schicht.
- **Typische AP1-Rechenaufgaben** (`/rechenaufgaben`): alle Berechnungsaufgaben nach Aufgabentyp gruppiert, mit Verweis auf Formel und Kapitel.
- Abkürzungsverzeichnis lässt sich per Link vorfiltern (Suche verlinkt direkt dorthin).

**3. Lerninhalte**
- Neue Datenquelle `src/data/ports.json`.

**4. Tests**
- 5 neue Unit-Tests für die Suche (Normalisierung, MDX-Bereinigung, Gewichtung, UND-Verknüpfung, Typfilter). Insgesamt 47 Unit-Tests bestanden.
- Typprüfung ohne Fehler, Build mit 83 Seiten. Sichtprüfung per Screenshot (Desktop, Smartphone, Kapitel mit Simulator, Lernmodus, Lernstand, Suche); dabei gefundene Darstellungsfehler (doppeltes Suchsymbol, Silbentrennung in Tabellen, doppelter Tabellenrahmen) behoben.
- Messung: Startseite ca. 6 KB, Kapitel ca. 20 KB, Aufgabenbibliothek ca. 84 KB (jeweils komprimiert); gesamtes JavaScript ca. 70 KB; Suchindex ca. 106 KB, nur auf der Suchseite geladen.

**5. Offen**
- Die Suche lädt beim ersten Suchen den gesamten Index. Bei deutlich mehr Inhalten sollte er aufgeteilt werden.

**6. Als Nächstes**
- Browser-Tests für alle neuen Funktionen, Dokumentation, Auslieferung.

---

## Version 0.2 – Phase 3: Übungsprüfung 3 und Auswertung (01.12.2026)

**1. Was wurde verändert?**
- Die Auswertung nach einer Simulation wurde grundlegend erweitert.

**2. Neue Funktionen**
- Auswertung zeigt jetzt: Ergebnis je Themenbereich mit Stufe, Themen gruppiert nach „beherrscht / solide / Lernbedarf“ (mit Links zu den Kapiteln), alle Aufgaben mit Punktverlust (mit Sprungmarke zur Musterlösung) und konkrete nächste Schritte inklusive Lernmodus „Schwächen“.

**3. Ergänzte Lerninhalte**
- **Übungsprüfung 3 – Hotel** (19 Teilaufgaben, exakt 100 Punkte, 90 Minuten). Neue Schwerpunkte, die in Prüfung 1 und 2 nicht vorkamen: kritische Menge und Kostenvergleich, Leasing oder Kauf, lineare Abschreibung, TCO, begründete Hardwareauswahl, Amortisation energiesparender Monitore, Server-Konsolidierung, RAID für zwei Laufwerke, VLSM-Subnetting, WLAN-Konzept, Firewall-Regeln für ein Gäste-VLAN, PoE-Planung, DSGVO-Grundsätze und -Rollen, Sammelkonto ablösen, CAL-Berechnung, Einweisung.
- Aufgabentypen: Zuordnung, Mehrfachauswahl, Berechnungen, Freitext mit Bewertungskriterien; Schwierigkeit 1 bis 3 gemischt.
- Stand: **28 Kapitel, 119 Aufgaben, 3 Übungsprüfungen**.

**4. Tests**
- Alle Rechenwerte vorab per Skript nachgerechnet.
- Datentest: Übungsprüfung 3 ergibt exakt 100 Punkte; jede Musterlösung erreicht die volle Punktzahl. 42 Unit-Tests bestanden, Typprüfung ohne Fehler, Build mit 80 Seiten.

**5. Offen**
- Freitextaufgaben werden weiterhin selbst bewertet – die Note ist deshalb eine Orientierung.

**6. Als Nächstes**
- Suchfunktion, Port-Übersicht, Sammlung typischer Rechenaufgaben, Überarbeitung von Navigation und Lesbarkeit.

---

## Version 0.2 – Phase 2: Lernsystem (01.12.2026)

**1. Was wurde verändert?**
- Die „Lernkontrolle“ am Kapitelende heißt jetzt **Wissensabfrage**: die 5 einfachsten passenden Aufgaben stehen oben, alle weiteren Aufgaben liegen eingeklappt darunter.
- Die Seite „Lernfortschritt“ wurde zur Übersicht **„Dein Lernstand“** ausgebaut.
- Das Speicherformat des Lernstands wurde rückwärtskompatibel erweitert (markierte Kapitel). Alte Exporte lassen sich weiterhin importieren.

**2. Neue Funktionen**
- **Kapitelstatus:** offen – in Bearbeitung – wiederholen – abgeschlossen. Abgeschlossen ist ein Kapitel, wenn es gelesen und die Wissensabfrage mit mindestens 67 % bestanden ist. Der Status erscheint im Kapitel, in der Seitenleiste und im Lernstand.
- **Schwierige Kapitel markieren** per Schaltfläche am Kapitelende.
- **Lernmodus `/training`** mit sechs Modi: Prüfungsmix (reihum aus allen Bereichen), Zufällig, Schwächen, fällige Wiederholung (unter 67 % oder älter als 7 Tage), markierte Kapitel, noch nicht bearbeitet – filterbar nach Bereich, Schwierigkeit und Anzahl, mit Auswertung je Thema.
- **Stärken und Schwächen:** Beherrschung je Bereich und Thema in drei Stufen nach IHK-Notengrenzen (ab 81 % beherrscht, ab 67 % solide, darunter Lernbedarf).
- **Empfehlungen für die nächsten Schritte** in fester Reihenfolge: markierte Kapitel, nicht bestandene Wissensabfragen, schwache Themen, fällige Wiederholungen, nächste neue Kapitel.

**3. Lerninhalte**
- Keine neuen Kapitel in dieser Phase.

**4. Tests**
- Neues Modul `src/lib/learning.ts` mit 7 Unit-Tests (Stufen, Kapitelstatus, Beherrschung inkl. Simulationen, fällige Aufgaben, Reihenfolge der Empfehlungen, alle Trainingsmodi). Insgesamt 42 Unit-Tests bestanden.
- Typprüfung ohne Fehler, Build mit 79 Seiten.
- Alle 18 bisherigen Browser-Tests bestanden (ein Test wurde an die eingeklappten Zusatzaufgaben angepasst).

**5. Offen**
- Browser-Tests speziell für Lernmodus und Lernstand folgen in Phase 6.

**6. Als Nächstes**
- Übungsprüfung 3 und eine genauere Auswertung nach jeder Simulation.

---

## Version 0.2 – Phase 1: Bestandsaufnahme und neue Lernkapitel (01.12.2026)

**1. Was wurde verändert?**
- Bestandsaufnahme des gesamten Projekts (Code, 19 Kapitel, 71 Aufgaben, 2 Simulationen, Tests, Dokumentation).
- Korrektur einer Zählung: In Version 0.1 waren es 19 Lernkapitel, nicht wie gemeldet 17.
- **Fehler behoben:** Die Zahlenerkennung in Rechenaufgaben las Eingaben mit einem Punkt und drei Nachkommastellen (z. B. `3.638`) als Tausenderzahl (3638). Jetzt gilt: ein einzelner Punkt ist immer ein Dezimalpunkt; mehrere Punkte (`17.179.869.184`) sind Tausendertrennzeichen.

**2. Neue Funktionen**
- Firewall-Regel-Simulator: zeigt, welche Regel ein Paket nach dem First-Match-Prinzip trifft und welche Regeln nie erreicht werden. Die Auswertungslogik liegt testbar in `src/lib/firewall.ts`.

**3. Ergänzte Lerninhalte**
- 9 neue Kapitel: Hardwarekomponenten (CPU, RAM, SSD, Mainboard, UEFI/TPM), Virtualisierung und Cloud, Ethernet und Netzwerkkabel, WLAN, Firewall/DMZ/VPN, Datenschutz nach DSGVO/BDSG, Authentifizierung/MFA/Passwörter, Malware/Phishing/Social Engineering/Ransomware, Softwarelizenzen und Urheberrecht.
- 29 neue Wissensabfragen zu diesen Kapiteln.
- Stand: **28 Kapitel, 100 Aufgaben**.

**4. Tests**
- 35 Unit-Tests bestanden (neu: 4 Tests für die Firewall-Logik, 3 zusätzliche Prüfungen der Zahlenerkennung).
- Datenprüfung: Jede neue Musterlösung erreicht bei der automatischen Bewertung die volle Punktzahl.
- Build ohne Fehler (78 Seiten).

**5. Offen**
- 139 Themen des Katalogs haben noch kein eigenes Kapitel (u. a. Betriebssysteme im Detail, Active Directory, Projektphasen/Vorgehensmodelle im Detail, Qualitätsmanagement, ER-Modell, WiSo-Themen für AP2).

**6. Als Nächstes**
- Lernsystem ausbauen (abgeschlossene Kapitel, schwierige Themen markieren, Wiederholung, Trainingsmodus, Empfehlungen).

---

## Version 0.1 – Erste Version (01.12.2026)

- Astro-Grundgerüst, Designsystem (Dark Theme), Navigation, SEO-Grundlagen.
- 19 Lernkapitel, 167 Themen im Katalog, 71 Aufgaben, 2 Übungsprüfungen à 100 Punkte.
- Prüfungsarchiv 2000–2026 mit ehrlicher Kennzeichnung, Statistik nur aus erfassten Daten.
- 31 Unit-Tests und 18 Browser-Tests bestanden.
