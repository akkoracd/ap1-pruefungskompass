# Architektur

## Entscheidungen

| Thema | Entscheidung | Begründung |
|---|---|---|
| Framework | **Astro 5** (statische Generierung) | HTML ohne unnötiges JavaScript → sehr gute Ladezeiten und Core Web Vitals, ideal für SEO; Content Collections für typisierte Lerninhalte; kostenloses Hosting als statische Seite |
| Inhalte | MDX (Kapitel) + JSON (Daten) | Inhalte getrennt von der Darstellung; JSON lässt sich später in eine Datenbank oder ein CMS übernehmen |
| Validierung | Zod-Schemas + Quervalidierung beim Build | fehlerhafte Inhalte erreichen nie die Website |
| Interaktivität | kleine Vanilla-TypeScript-Skripte je Komponente („Islands“ ohne Framework) | geringe Bundle-Größe, keine Laufzeitabhängigkeiten |
| Logik | reine Funktionen in `src/lib` | im Browser und in Tests identisch nutzbar |
| Fortschritt | `ProgressStore`-Schnittstelle, aktuell localStorage | später austauschbar gegen API/Cloud-Sync ohne UI-Änderung |
| Design | eigenes Designsystem (CSS-Variablen), IBM Plex Sans/Serif/Mono, Lucide-Icons | ruhige, editoriale Gestaltung nach dem Vorbild technischer Dokumentationen; Dark Theme Standard, Light Theme umschaltbar |

## Designsystem

- Farben: neutrale, leicht warme Grautöne; eine Akzentfarbe (Petrol `#7cc4c9` dunkel / `#1f7a82` hell) für Interaktion; Bernstein für Hinweise; Grün/Rot nur für Bewertungen.
- Typografie: Serif nur für Seitentitel (H1), Sans für Text und UI, Mono für Adressen, Code und Kennzahlen.
- Keine Verläufe, keine Glaseffekte, Animationen nur mit didaktischem Zweck; `prefers-reduced-motion` wird respektiert.

## Module seit Version 0.2

| Modul | Aufgabe |
|---|---|
| `src/lib/learning.ts` | Kapitelstatus, Beherrschungsstufen (81 % / 67 % nach IHK-Notengrenzen), Empfehlungen, Auswahl der Trainingsaufgaben. Reine Funktionen, Daten werden übergeben. |
| `src/lib/search.ts` | Normalisierung, Bewertung und Ausschnitte der Volltextsuche. Der Index entsteht beim Build unter `/suchindex.json` (`src/pages/suchindex.json.ts`). |
| `src/lib/firewall.ts` | Auswertung von Firewall-Regeln nach First Match und Default Deny (Simulator im Kapitel Firewall). |
| `src/lib/progress.ts` | Lernstand; Format `version: 1`, seit 0.2 rückwärtskompatibel um `flaggedLessons` erweitert. |

## Module seit Version 0.3

| Modul | Aufgabe |
|---|---|
| `src/lib/radar.ts` | Zuordnung der externen Prüfungsauswertung zu Kapiteln, Priorität je Kapitel (55 % Prüfungsgewicht, 45 % Lernbedarf). Wird vom Themen-Radar **und** vom Lernplan genutzt. |
| `src/lib/freetext.ts` | Transparenter Begriffshinweis für Freitextaufgaben (nur Orientierung, Punkte vergibt die lernende Person). |
| `src/lib/lab-network.ts` | IT-Labor: IPv4-Adressklassen, Prüfung einer Client-Konfiguration gegen einen Adressplan, Fehlerbilder mit vereinfachten Befehlsausgaben. |
| `src/lib/netzplan.ts` | Netzplanberechnung (Vorwärts/Rückwärts, GP/FP, kritischer Pfad, Kreiserkennung). |
| `src/lib/desk-check.ts` | Schreibtischtest-Programme: Pseudocode zur Anzeige und gleichwertige Funktion, die die Wertetabelle erzeugt. |
| `src/lib/flashcards.ts` | Leitner-System (5 Fächer), Fälligkeit, Zusammenstellung einer Lernrunde. |
| `src/lib/cards-data.ts` | Lädt Karten aus `src/data/flashcards` und erzeugt Begriffskarten aus dem Glossar (nur beim Build). |
| `src/lib/studyplan.ts` | Lernplan: Lerntage, Verteilung der Kapitel nach Priorität, Wiederholungen, Übungsprüfungen, Warnungen. Wird bei jedem Aufruf aus dem aktuellen Lernstand neu berechnet. |
| `src/lib/learner-payload.ts` | Beim Build erzeugte Metadaten (Kapitel, Lernzeit, Quiz, Relevanz) für Seiten, die im Browser mit dem Lernstand rechnen. |
| `src/config/labor.ts` | Stationen des IT-Labors; die Route `src/pages/labor/[station].astro` bindet je Station die Komponenten ein. |

`ProgressData` bleibt `version: 1` und wurde rückwärtskompatibel um `cards` (Kartenzustand) und `plan` (Lernplan-Einstellungen, erledigte Einträge) erweitert. Alte Exporte lassen sich weiter importieren.

Die Wissensabfrage eines Kapitels wird automatisch gebildet: die fünf passenden Aufgaben mit der niedrigsten Schwierigkeit (`quizTaskIds`). Neue Aufgaben zu einem Thema verändern sie also automatisch.

## Erweiterbarkeit

### AP2 und weitere Berufe

- `src/data/tracks.json` enthält bereits `ap2-fisi` und `ap2-fiae` (inaktiv).
- Themen haben ein Feld `tracks`; Simulationen und Prüfungsmetadaten ein Feld `track`.
- Für AP2: Track aktivieren, Seiten unter `src/pages/ap2-…` analog zu `src/pages/ap1` anlegen (oder die AP1-Seiten in eine dynamische Route `[track]` überführen), Themen und Aufgaben mit `tracks: ["ap2-fisi"]` ergänzen.

### Benutzerkonten, Google-Login, Cloud-Synchronisierung

1. Astro auf hybrides Rendering umstellen (Adapter für Netlify/Cloudflare).
2. Auth-Anbieter mit kostenlosem Kontingent (z. B. Supabase Auth oder Auth.js mit Google-Provider).
3. Zweite Implementierung von `ProgressStore` (`src/lib/progress.ts`), die per API speichert; beim ersten Login lokale Daten übernehmen (Export-Format existiert bereits).
4. Weitere Felder (z. B. Favoriten) in `ProgressData` ergänzen; Lernplan und Karteikarten liegen bereits dort und würden automatisch mit synchronisiert.

## Qualitätssicherung

- `tests/network.test.ts` – Subnetting- und IPv6-Logik
- `tests/grading.test.ts` – Notenschlüssel, Zahlenerkennung, Teilpunkte
- `tests/stats.test.ts` – Statistik mit synthetischen Daten
- `tests/data.test.ts` – Konsistenz aller Inhalte, jede Musterlösung erreicht volle Punktzahl, jede Simulation 100 Punkte
- `tests/learning.test.ts`, `tests/search.test.ts`, `tests/firewall.test.ts` – Lernlogik, Suche, Firewall-Regeln
- `tests/radar.test.ts`, `tests/freetext.test.ts` – externe Auswertung (Plausibilität 1.097 von 1.100 Punkten), Begriffshinweis
- `tests/lab.test.ts`, `tests/flashcards.test.ts`, `tests/studyplan.test.ts` – IT-Labor, Netzplan, Schreibtischtest, Karteikarten, Lernplan
- `tests/e2e/browser.mjs` – 62 Browser-Tests (alle Seiten, Werkzeuge, Lernsystem, Radar, Freitext, Labor, Karteikarten, Lernplan, Smartphone-Breite)

## Ergänzungen in Version 0.4

| Modul | Aufgabe |
|---|---|
| `public/trainer/app/*.html` | Die zwei Rechentrainer als eigenständige Seiten. Erzeugt mit `scripts/trainers/patch.py` aus den Originalen in `scripts/trainers/original/` (Lernstand, Design-Anbindung, Einbettung, Vorauswahl per URL). Die Kernlogik (`<script id="core">`) bleibt unverändert – ein Test prüft das. |
| `src/config/trainer.ts` | Konfiguration der Trainer (Datei, Speicherschlüssel, Kapitel, Kategorien) und reine Funktionen für Statistik, Export, Import und Zurücksetzen. |
| `src/pages/trainer/` | Übersicht und Einbettungsseiten. Die Dateien liegen unter `/trainer/app/`, damit `/trainer/subnetting` (Seite) und die Trainerdatei sich nicht überschneiden. |
| `desktop/` | PC-Version in Go: bettet `dist/` ein (`go:embed`), liefert es über 127.0.0.1:47321 aus, öffnet Edge/Chrome im App-Modus mit eigenem Profil, beendet sich ohne Herzschlag der Seiten. `rsrc_windows_amd64.syso` enthält das Programmsymbol (erzeugt mit `scripts/desktop/make_syso.py`). |

Die Rechentrainer speichern unter `kompass:trainer:subnetting` und `kompass:trainer:dateneinheiten` und lesen das Design aus `kompass:theme` (Änderungen kommen über das `storage`-Ereignis an).

