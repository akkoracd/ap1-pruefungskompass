# AP1 Prüfungskompass

Kostenlose Lern-App für die **AP1 (Abschlussprüfung Teil 1)** der Ausbildung **Fachinformatiker/in Systemintegration** – Prüfungsbereich „Einrichten eines IT-gestützten Arbeitsplatzes“.

Läuft als **Website** und als **PC-Version** (eine HTML-Datei, komplett offline).

## Inhalt (v1.0)

| Bereich | Umfang |
|---|---|
| Lernthemen | 18 Kapitel in 5 Bereichen: Hardware & Arbeitsplatz, Netzwerk, IT-Sicherheit & Datenschutz, Software & Daten, Projekt & Wirtschaft |
| Übungsaufgaben | 97 eigene Aufgaben (Multiple Choice + Rechenaufgaben) mit Erklärung, Modus „nur neue & falsche“ |
| Karteikarten | 78 Karten, Leitner-System mit 5 Fächern |
| Prüfungssimulation | 20 Aufgaben (4 je Bereich), 30 Minuten, IHK-Notenschlüssel, Auswertung nach Bereichen |
| Trainer | IPv4 & Subnetting (VLSM, IP-Analyse, Subnetze, Maske ↔ Präfix) · Dateneinheiten (inkl. Prüfungsmodus) |
| Fortschritt | Statistik je Bereich, Prüfungs-Countdown, Sicherung (Export/Import), nächster Lernschritt |

Alle Texte und Aufgaben sind **eigene Inhalte im AP1-Stil** – keine Original-IHK-Aufgaben (diese sind urheberrechtlich geschützt).

## Entwicklung

```bash
npm install
npm run dev        # lokaler Server mit Live-Reload
npm test           # Unit-Tests (Vitest)
npm run build      # Website → dist/
npm run build:pc   # PC-Version → release/AP1-Pruefungskompass-PC-v<version>.zip
```

Browser-Test (Python + Playwright): `python3 tests/e2e/app.py dist-pc/index.html screenshots/`

## Aufbau

```
src/
  main.ts              Router (Hash-Routing), Navigation, Design
  styles.css           Designsystem hell/dunkel
  content/             Lerninhalte (Kapitel, Aufgaben, Karteikarten, Themen)
  lib/                 Lernstand (ProgressStore), Bewertung, Leitner, Statistik
  pages/               Startseite, Lernthemen, Kapitel, Üben, Karten, Simulation, Trainer, Fortschritt
  trainers/            die zwei eigenständigen Trainer (laufen im iframe)
pc/                    Starter, Verknüpfungs-Skript, Icon, LIESMICH für die PC-Version
scripts/package-pc.mjs ZIP für die PC-Version
docs/                  Entwicklungsprotokoll
```

- **Lernstand** liegt im `localStorage` (Schlüssel `ap1k-progress-v1`) hinter der Klasse `ProgressStore` – später austauschbar (z. B. Konto/Sync).
- **Trainer** speichern ihre Statistik unter `ap1pc-units` / `ap1pc-ipv4` und melden Änderungen per `postMessage`.
- **Hash-Routing** (`#/lernen/raid-speicher`), damit die PC-Version per Doppelklick (`file://`) funktioniert.

## Hosting

Die Website ist statisch (`dist/`) und kann z. B. bei Netlify gehostet werden (`netlify.toml` liegt bei).
Für bessere Auffindbarkeit (SEO) ist als nächster Schritt geplant, die Kapitel zusätzlich als eigene HTML-Seiten vorzurendern.
