# Themenanalyse AP1 (Version 0.3)

Stand: 01.12.2026 · Grundlage für die Inhaltsplanung ab Version 0.3.

## Quellen

| Nr. | Quelle | Art | Stand |
|---|---|---|---|
| Q1 | IT-Berufe-Podcast (Stefan Macke): [Mögliche Themen von Teil 1 der GAP](https://it-berufe-podcast.de/vorbereitung-auf-die-ihk-abschlusspruefung-der-it-berufe/moegliche-themen-von-teil-1-der-gestreckten-abschlusspruefung-gap-in-den-it-berufen/) | Gliederung des Autors in 21 Themencluster; nach eigener Angabe auf Basis des AP1-Prüfungskatalogs (Oktober 2024, gültig ab Frühjahr 2025), der BIBB-Umsetzungshilfe und eigener Empfehlungen | 16.10.2026 |
| Q2 | IT-Berufe-Podcast: [Themen der schriftlichen IHK-Prüfungen – AP1](https://it-berufe-podcast.de/vorbereitung-auf-die-ihk-abschlusspruefung-der-it-berufe/themen-der-schriftlichen-ihk-pruefungen-der-it-berufe/#ap1_themen_punkte) | Private Auswertung von 11 AP1-Prüfungen (Herbst 2021 bis Herbst 2026): Häufigkeit und Punktsummen je Cluster und Einzelthema | Metadaten 16.10.2026, abgerufen 01.12.2026 |

**Wichtig:** Beide Quellen sind **keine Veröffentlichungen der IHK, AkA oder ZPA**. Die Zahlen aus Q2 wurden unverändert in `src/data/extern/ap1-themenauswertung.json` übernommen und auf der Seite *Themen-Radar* mit Quelle, Zeitraum und Einschränkungen angezeigt. Prüfungsaufgaben werden nicht übernommen. Q1 wurde nur zur Gliederung und Lückensuche genutzt; ihr Text wurde nicht kopiert.

### Abgleich mit offiziellen Angaben

- Prüfungstermine in Q2 beginnen mit Herbst 2021 (29.09.2021). Das stimmt mit der IHK-Angabe überein, dass die erste AP1 am 29.09.2021 stattfand (siehe Quellen auf `/ap1`).
- Plausibilität: Die Clusterpunkte aus Q2 ergeben 1.097 von 1.100 möglichen Punkten (11 Prüfungen × 100 Punkte). Die Einzelthemen ergeben 1.128 Punkte, weil eine Aufgabe mehreren Schlagwörtern zugeordnet sein kann. Beides ist in einem Test festgehalten (`tests/radar.test.ts`).
- Nicht überprüfbar: wie Punkte bei Mehrfachzuordnung verteilt werden und ob Prüfungen aus Baden-Württemberg (eigene Aufgabensätze seit 2022) enthalten sind. Beides steht als Einschränkung auf der Seite.

## Priorisierung nach Prüfungspunkten (Q2)

Die zehn Einzelthemen mit den meisten Punkten (Summe über 11 Prüfungen):

| Rang | Thema | Prüfungen | Punkte | Kapitel vor v0.3 |
|---|---|---|---|---|
| 1 | Nutzwertanalyse | 4 | 45 | vorhanden |
| 2 | ERM | 6 | 42 | **fehlte** |
| 3 | Schreibtischtest | 5 | 41 | **fehlte** |
| 4 | Netzplan | 4 | 35 | vorhanden |
| 5 | Kosten berechnen | 7 | 33 | teilweise |
| 6 | Dateigrößen berechnen | 4 | 29 | vorhanden |
| 7 | IPv6 | 4 | 28 | vorhanden |
| 8 | SQL | 3 | 26 | nur SELECT auf einer Tabelle |
| 9 | Datenschutz | 7 | 22 | vorhanden |
| 10 | Künstliche Intelligenz | 3 | 20 | **fehlte** |

Auf Clusterebene liegen Hardware (142 P.), Netzwerktechnik (140), IT-Sicherheit (132), Softwareentwicklung (120) und Projektmanagement (104) vorn. Softwareentwicklung und Datenbanken (81) waren in v0.2 am schwächsten abgedeckt.

## Abgleich je Themencluster (Q1) mit dem Stand v0.2

| Cluster (Q1) | Punkte (Q2) | Abdeckung v0.2 | Lücken | Maßnahme v0.3 |
|---|---|---|---|---|
| Projektmanagement | 104 | Netzplan, Phasen, Magisches Dreieck | Lastenheft/Pflichtenheft, SMART, Stakeholder, Risiko, Ist-Analyse | Kapitel *Projektziele, Lasten- und Pflichtenheft* |
| Methoden und Modelle | (in PM) | Wasserfall, V-Modell, Scrum, Netzplan, Gantt | Kanban, Puffer im Detail | Netzplan-Rechner im IT-Labor |
| Teamarbeit | – | nicht vorhanden | Teamphasen, Feedback | niedrige Priorität (in Q2 nicht gezählt) |
| Wirtschaftlichkeit | 78 | Kostenvergleich, Brutto/Netto | Stundensatz, Handelskalkulation, Zinsen, Amortisation, Leasing | Kapitel *Kalkulation und Stundensatz*, *Investitionsrechnung* |
| Märkte und Bedarfe | 21 | nur Bedarfsanalyse | Marktformen, Rechtsformen | offen (niedrige Punkte) |
| Kundenberatung/Präsentieren | 72 | Kommunikationsmodelle, Bedarfsanalyse | Präsentation, E-Mail, Schulung, Recherche, Englisch | Kapitel *Präsentation, Schulung und E-Mail*, *Englische Fachtexte* |
| Marketing / Angebotsvergleich | 77 | Nutzwertanalyse, Angebotsvergleich | Kalkulation | siehe Wirtschaftlichkeit |
| Hardware | 142 | Komponenten, RAID, Energie | Schnittstellen/Monitoranschlüsse, Ergonomie, Remotearbeit | Kapitel *Schnittstellen und Peripherie*, *Ergonomie und Remotearbeit* |
| Netzwerktechnik | 140 | sehr gut (8 Kapitel) | Netzwerkdiagnose/-konfiguration, APIPA | Kapitel *Netzwerkdiagnose*, Labor-Stationen |
| Multimedia | 51 | Speichereinheiten, Bildgrößen | Zeichencodierung, Kompression, Formate, QR-Codes | Kapitel *Zeichencodierung, Kompression und Dateiformate* |
| Internet | – | nicht vorhanden | URL, Webserver, Impressum | offen (in Q2 kaum gezählt) |
| Software | 4 | Lizenzen | KI (in Q2 20 P.) | Kapitel *Künstliche Intelligenz* |
| Betriebssysteme | 4 | Dateisysteme, Kommandozeile | PowerShell, AD, Gruppenrichtlinien | Kapitel *PowerShell, Active Directory und Gruppenrichtlinien* |
| Softwareentwicklung | 120 | Pseudocode und SQL-SELECT in einem Kapitel | Schreibtischtest, Struktogramm, UML, Algorithmen | Kapitel *Schreibtischtest und Algorithmen*, *Struktogramm und PAP*, *UML-Diagramme* |
| Datenbanken | 81 | nur SELECT | ERM, Normalisierung, DML, JOIN, GROUP BY | Kapitel *Datenbanken und ER-Modell*, *SQL-Grundlagen* |
| Qualitätssicherung | – | nicht vorhanden | PDCA, Teststufen, Testverfahren | Kapitel *Qualitätsmanagement und Softwaretests* |
| Datenschutz | 22 | gut | – | – |
| IT-Sicherheit | 132 | sehr gut (6 Kapitel) | Endpoint-Security/Härtung/Logging | Abschnitt im Kapitel *PowerShell …* bzw. offen |
| Verträge | 15 | gut | – | – |
| Leistungserbringung | 14 | nur Incident/SLA | Abnahme, Rollout | Abschnitt in *Qualitätsmanagement und Softwaretests* |
| Change Management | 9 | ITIL-Change kurz | Veränderungsmodelle, Widerstände | Kapitel *Change Management* |

## Umsetzungsstand nach Phase 3

Alle Maßnahmen der Tabelle oben sind umgesetzt; Netzwerkdiagnose wurde als eigenes Kapitel statt als Labor-Station allein umgesetzt, Märkte und Rechtsformen haben zusätzlich ein Kapitel erhalten. Weiterhin ohne eigenes Kapitel (niedrige Punktzahl in Q2): Teamarbeit, Internet/Webtechnik, Marketing. Details stehen im Entwicklungsprotokoll.
