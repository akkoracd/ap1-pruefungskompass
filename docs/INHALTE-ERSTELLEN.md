# Inhalte erstellen

## Neues Lernkapitel

1. Datei `src/content/lessons/<url-name>.mdx` anlegen (Kleinbuchstaben, Bindestriche – der Name wird zur URL `/lernen/<url-name>`).
2. Kopfbereich (Frontmatter):

```yaml
---
title: Titel des Kapitels
description: Max. ca. 160 Zeichen, wird als Meta-Description für Suchmaschinen genutzt.
area: netzwerk            # Bereich aus src/data/topics.json → areas
topics: [dhcp, dns]       # Themen-IDs aus src/data/topics.json → topics
level: einstieg           # einstieg | mittel | fortgeschritten
status: entwurf           # erst nach fachlicher Prüfung gegen Quellen: geprueft
updated: 2026-12-01
order: 30                 # Reihenfolge innerhalb des Bereichs
sources:
  - title: RFC 2131 – Dynamic Host Configuration Protocol
    url: https://www.rfc-editor.org/rfc/rfc2131
---
```

3. Inhalt mit den festen Abschnitten (H2):
   `Überblick` · `Grundlagen` · `Ausführliche Erklärung` · `Visualisierung` (optional) · `Praxisbeispiel` · `Prüfungsrelevanz` · `Typische Prüfungsfragen` · `Häufige Fehler` · `Zusammenfassung`.
   Die **Wissensabfrage** wird automatisch erzeugt: die fünf einfachsten Aufgaben, die eines der `topics` haben; alle weiteren passenden Aufgaben erscheinen eingeklappt darunter. Jedes Kapitel sollte daher mindestens 3–5 eigene Aufgaben haben.

4. Verfügbare Komponenten (oben in der MDX-Datei importieren):

```mdx
import Callout from '../../components/content/Callout.astro';
import Figure from '../../components/content/Figure.astro';
import SubnetTrainer from '../../components/interactive/SubnetTrainer.astro';

<Callout type="merke">…</Callout>   {/* merke | achtung | praxis | pruefung | info */}
<Figure caption="…"><svg …/></Figure>
<SubnetTrainer ip="10.0.0.5" prefix={24} />
```

Weitere interaktive Bausteine: `OsiExplorer`, `PacketJourney`, `RaidVisualizer`, `Ipv6Tool`, `BackupTimeline`, `FirewallSimulator`.

## Neue Aufgabe

Aufgaben liegen als JSON-Arrays in `src/data/tasks/*.json`. Gemeinsame Felder:

| Feld | Bedeutung |
|---|---|
| `id` | eindeutig, Kleinbuchstaben/Bindestriche |
| `title` | Kurztitel |
| `topics` | Themen-IDs (mindestens eine) |
| `points`, `difficulty` | Punkte; Schwierigkeit 1–3 |
| `origin` | immer `"eigen"` |
| `operator` | IHK-Operator, z. B. „nennen“, „berechnen“, „erläutern“ |
| `scenario`, `prompt`, `explanation` | Markdown; die Erklärung enthält den vollständigen Lösungsweg |

Typen: `single` (options + correct), `multi` (options + correct[]), `fields` (Eingabefelder mit `kind`: text, number, ip, ipv6; `tolerance`, `unit`, `points`), `match` (pairs left/right), `text` (modelAnswer + criteria mit Punkten – Summe = points).

`npm run validate` prüft u. a., dass jede Musterlösung bei der automatischen Bewertung die volle Punktzahl erreicht.

## Neue Simulation

`src/data/simulations/<id>.json` mit `situation` (fiktives Unternehmen) und `sections` (Aufgaben-IDs). Die Summe aller Aufgabenpunkte muss **genau 100** ergeben, sonst bricht der Build ab.

## Neue Karteikarte

Karten liegen in `src/data/flashcards/*.json` (beliebig viele Dateien):

```json
{ "id": "k-raid-backup", "lesson": "raid", "front": "Warum ersetzt RAID keine Datensicherung?", "back": "RAID schützt nur vor dem **Ausfall einzelner Platten** …" }
```

- `id` beginnt mit `k-` und ist eindeutig, `lesson` ist der Dateiname eines Kapitels.
- `back` ist Markdown (Listen und Tabellen erlaubt) und soll die Antwort **ausführlich** erklären, nicht nur ein Stichwort nennen.
- Glossarbegriffe werden automatisch zu Karten (`g-…`) und dem ersten Kapitel mit passendem Thema zugeordnet.

## Neue Station im IT-Labor

1. Logik als reine Funktion in `src/lib` schreiben und in `tests/lab.test.ts` testen.
2. Komponente in `src/components/lab/` anlegen (Klasse `lab-box` für den einheitlichen Rahmen).
3. Station in `src/config/labor.ts` eintragen (Slug, Titel, Kurzbeschreibung, Icon, Gruppe, passende Kapitel, Anleitung).
4. In `src/pages/labor/[station].astro` die Komponente für den Slug einbinden.

## Freitextaufgaben (seit v0.3)

Jede Aufgabe vom Typ `text` braucht `modelAnswer`, `expected` (erwartete Inhalte), `criteria` (Text, Punkte, `keywords` als Wortstämme für den Begriffshinweis) und `typicalErrors`. Die Summe der Kriterienpunkte muss die Aufgabenpunkte ergeben, und die Musterlösung muss mindestens 75 % der Begriffshinweise treffen – beides prüfen die Tests.

## Qualitätsregeln

- Keine Aufgabe als Original-IHK-Aufgabe ausgeben, keine Originalaufgaben abschreiben oder nur leicht abwandeln.
- Jede Rechnung nachrechnen (am besten per Skript) und den Rechenweg in `explanation` aufschreiben.
- Fachliche Aussagen mit Quelle belegen; Unsicherheiten im Text kennzeichnen.
