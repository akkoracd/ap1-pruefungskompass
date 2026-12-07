# IT-Prüfungskompass

Kostenlose Lernplattform zur Vorbereitung auf die **IHK-Abschlussprüfung Teil 1 (AP1)** der IT-Berufe – „Einrichten eines IT-gestützten Arbeitsplatzes“. Die AP1 ist für alle IT-Berufe identisch (Fachinformatiker/-in aller Fachrichtungen, IT-System-Elektroniker/-in, Kaufleute für IT-System- bzw. Digitalisierungsmanagement).

Stand: Version 0.4 (Dezember 2026) – läuft lokal, als **PC-Programm für Windows** (eine `.exe`, offline) und ist für eine spätere Veröffentlichung vorbereitet. Änderungen je Entwicklungsphase: [`docs/ENTWICKLUNGSPROTOKOLL.md`](docs/ENTWICKLUNGSPROTOKOLL.md).

## Was enthalten ist

| Bereich | Inhalt |
|---|---|
| Lernkapitel | 49 ausführliche Kapitel nach einheitlichem Aufbau (Überblick, Grundlagen, Erklärung, Visualisierung, Praxis, Prüfungsrelevanz, typische Fragen, häufige Fehler, Zusammenfassung, Wissensabfrage) – priorisiert nach der Prüfungsrelevanz laut externer Auswertung |
| Themen-Radar | Häufigkeit und Punkte der Themen in 11 ausgewerteten AP1-Prüfungen (externe, gekennzeichnete Quelle) neben dem eigenen Lernstand, mit Heatmap und Empfehlungen |
| Rechentrainer | **IPv4 & Subnetting** (VLSM, IP-Analyse, Subnetze teilen, Maske ↔ Präfix, Hilfsblatt) und **Dateneinheiten** (bit/Byte, dezimal/binär, Fehleranalyse, Prüfungsmodus mit Note) – unbegrenzt neue Aufgaben mit Rechenweg, Statistik im Lernstand |
| IT-Labor | 11 Stationen: Netzwerk konfigurieren, IPv4/IPv6, Subnetting, DHCP/DNS, Firewall, Netzwerkfehler simulieren, OSI-Modell, RAID, Hardware (Mainboard), Schreibtischtest, Netzplan |
| Karteikarten | 215 Karten (147 ausführliche Prüfungskarten, 68 Begriffskarten) mit Leitner-Wiederholungssystem in 5 Fächern |
| Lernplan | persönlicher Plan bis zum Prüfungsdatum: Kapitel nach Priorität und Schwächen, Wiederholungen, Übungsprüfungen, Abhaken, Druckansicht |
| Lernsystem | Wissensabfrage je Kapitel, Kapitelstatus, schwierige Kapitel markieren, Stärken und Schwächen je Bereich und Thema, Empfehlungen für die nächsten Schritte |
| Lernmodus | 6 Trainingsmodi: Prüfungsmix, Zufällig, Schwächen, fällige Wiederholung, markierte Kapitel, noch nicht bearbeitet |
| Themenkatalog | 187 Themen in 8 Bereichen, zugeordnet zu den Bereichen des AP1-Prüfungskatalogs |
| Aufgaben | 251 selbst erstellte Aufgaben mit Musterlösung; Freitextaufgaben mit erwarteten Inhalten, Bewertungskriterien, Punktverteilung, typischen Fehlern, Vergleich mit der Musterlösung und transparentem Begriffshinweis |
| Simulation | 3 Übungsprüfungen à 100 Punkte / 90 Minuten mit Timer, IHK-Notenschlüssel und Auswertung |
| Prüfungsarchiv | Jahre 2000–2026 mit ehrlicher Kennzeichnung (vor Herbst 2021 keine AP1; Originale urheberrechtlich geschützt) |
| Statistik | Themengewichtung **nur** aus selbst erfassten Originalprüfungs-Metadaten (aktuell 0); externe Auswertung getrennt im Themen-Radar |
| Nachschlagen | Volltextsuche, Glossar, Formelsammlung, Ports und Protokolle, Abkürzungsverzeichnis |
| Lernstand | lokal im Browser (Aufgaben, Kapitel, Karteikarten, Lernplan, Rechentrainer), mit Export/Import |
| PC-Version | `IT-Pruefungskompass.exe`: enthält die komplette Website, startet einen lokalen Server (nur 127.0.0.1) und öffnet die App als eigenes Edge-/Chrome-Fenster |

## Installation und Start (lokal)

Voraussetzung: **Node.js 18.20.8 oder neuer** (empfohlen: Node 22 LTS) – Download unter <https://nodejs.org>.

```bash
# 1. In den Projektordner wechseln
cd ap1-lernplattform

# 2. Abhängigkeiten installieren (einmalig, ca. 1 Minute)
npm install

# 3. Entwicklungsserver starten
npm run dev
```

Dann im Browser **http://localhost:4321** öffnen. Änderungen an Inhalten werden sofort neu geladen.

### Weitere Befehle

| Befehl | Zweck |
|---|---|
| `npm run dev` | Entwicklungsserver mit automatischem Neuladen |
| `npm test` | 97 automatisierte Tests (Netzwerk, Bewertung, Freitext, Lernlogik, Radar, Labor, Netzplan, Karteikarten, Lernplan, Rechentrainer, Datenkonsistenz) |
| `npm run validate` | nur die Inhaltsdaten prüfen (IDs, Themen, Punktsummen, Musterlösungen) |
| `npm run build` | statische Website nach `dist/` erzeugen |
| `npm run preview` | den Build lokal ansehen (wie später online) |
| `npm run verify` | Validierung + Tests + Build in einem Schritt |
| `npm run test:e2e` | 76 Browser-Tests (benötigt `npm run build` und `npm run preview` in einem zweiten Terminal sowie Google Chrome; anderer Pfad über `CHROME_PATH`) |
| `npm run build:pc` | PC-Version bauen → `release/IT-Pruefungskompass-PC-v<version>.zip` (benötigt zusätzlich [Go](https://go.dev) ≥ 1.22) |
| `npm run build:trainer` | Rechentrainer aus `scripts/trainers/original/` neu erzeugen (Python 3) |

## Projektstruktur

```text
ap1-lernplattform/
├─ src/
│  ├─ config/site.ts          Name, Navigation, Texte der Website
│  ├─ config/labor.ts         Stationen des IT-Labors
│  ├─ content/lessons/*.mdx   Lernkapitel (Dateiname = URL /lernen/<name>)
│  ├─ data/
│  │  ├─ topics.json          Themenkatalog + Bereiche + Prüfungskatalog-Zuordnung
│  │  ├─ tracks.json          Prüfungen (AP1 aktiv, AP2 vorbereitet) und Berufe
│  │  ├─ tasks/*.json         Aufgabenbibliothek
│  │  ├─ simulations/*.json   Prüfungssimulationen (verweisen auf Aufgaben-IDs)
│  │  ├─ archive/years.json   Prüfungsarchiv 2000–2026
│  │  ├─ archive/exams/       Metadaten ausgewerteter Originalprüfungen (für die Statistik)
│  │  ├─ extern/              externe Prüfungsauswertung (Themen-Radar), unverändert übernommen
│  │  ├─ flashcards/*.json    Karteikarten (je Karte: Kapitel, Frage, Antwort)
│  │  └─ glossary.json, abbreviations.json, formulas.json, ports.json
│  ├─ lib/                    Logik ohne UI: Netzwerk, Bewertung, Statistik, Schemas, Fortschritt,
│  │                          Lernlogik (learning.ts), Suche (search.ts), Firewall-Regeln (firewall.ts),
│  │                          Radar (radar.ts), Freitext (freetext.ts), Labor (lab-network.ts, netzplan.ts,
│  │                          desk-check.ts), Karteikarten (flashcards.ts), Lernplan (studyplan.ts)
│  ├─ components/             UI-Bausteine, Aufgaben, interaktive Visualisierungen
│  ├─ layouts/, pages/        Seitenvorlagen und Routen
│  ├─ scripts/task-engine.ts  Aufgabenlogik im Browser
│  └─ styles/                 Designsystem (Farben, Typografie, Abstände)
├─ tests/                     Vitest-Tests (Unit) und tests/e2e (Browser)
└─ docs/                      Architektur und Anleitungen
```

Inhalte stehen **nicht** in den UI-Komponenten, sondern in `src/data` und `src/content`. Alle Daten werden beim Build mit Zod-Schemas geprüft; Fehler (unbekannte Themen, doppelte IDs, Simulation ≠ 100 Punkte) brechen den Build mit verständlicher Meldung ab.

## Inhalte ergänzen

- **Neues Lernkapitel:** siehe [`docs/INHALTE-ERSTELLEN.md`](docs/INHALTE-ERSTELLEN.md)
- **Neue Aufgabe / Simulation:** ebenda
- **Originalprüfung für die Statistik erfassen:** [`docs/PRUEFUNGEN-ERFASSEN.md`](docs/PRUEFUNGEN-ERFASSEN.md)
- **Architektur und Erweiterung (AP2, Konten, Cloud):** [`docs/ARCHITEKTUR.md`](docs/ARCHITEKTUR.md)

## Online stellen auf Render (kostenlos)

Die Website wird als **statische Seite** auf [Render](https://render.com) veröffentlicht – kostenlos, mit einer kostenlosen Adresse `*.onrender.com`. Die Einstellungen stehen in [`render.yaml`](render.yaml).

1. Bei Render mit dem GitHub-Konto anmelden.
2. **New → Blueprint** wählen, das Repository `ap1-pruefungskompass` freigeben und auswählen, dann **Apply**.
3. Render führt `npm ci && npm run verify` aus (Prüfung der Inhalte, Tests, Build) und veröffentlicht den Ordner `dist`.
4. Danach baut jeder Push auf `main` die Website automatisch neu. Schlägt ein Test fehl, bleibt die alte Version online.

Vergibt Render eine andere Adresse als `https://ap1-pruefungskompass.onrender.com` (wenn der Name schon vergeben ist), im Render-Dashboard unter *Environment* `SITE_URL` anpassen und neu bauen – sonst zeigen Sitemap und Canonical-Links auf die falsche Adresse.

## Alternativ: andere kostenlose Anbieter

Die Website ist rein statisch und kann kostenlos auf Netlify, Cloudflare Pages oder GitHub Pages gehostet werden (kostenlose Subdomain, z. B. `it-pruefungskompass.netlify.app`).

1. Projekt in ein GitHub-Repository hochladen.
2. Bei Netlify „Add new site → Import from Git“ wählen. `netlify.toml` ist bereits vorhanden (Build: `npm run verify`, Ordner: `dist`).
3. Unter *Environment variables* `SITE_URL` auf die spätere Adresse setzen (wichtig für Sitemap, Canonical-Links und robots.txt).
4. Eine eigene Domain kann später im Netlify-Dashboard ergänzt werden.

## Grundsätze

- Keine erfundenen Originalprüfungen, keine erfundenen Statistiken. Alle Aufgaben tragen den Hinweis „Eigene Übungsaufgabe“.
- Offizielle Angaben mit Quellen; Lernkapitel mit Prüfstatus und Datum.
- Keine Cookies, kein Tracking, keine externen Ressourcen (Schriften werden lokal ausgeliefert).
- Unabhängiges Projekt – kein Angebot der IHK, DIHK oder ZPA Nord-West.

## Lizenzen

Eigener Code: MIT. Verwendete Bibliotheken: Astro (MIT), Lucide-Icons (ISC), IBM Plex über Fontsource (SIL OFL 1.1), Zod (MIT), marked (MIT), Vitest (MIT), playwright-core für Browser-Tests (Apache 2.0, nur Entwicklung). Übersicht auch auf der Seite „Über das Projekt“.
