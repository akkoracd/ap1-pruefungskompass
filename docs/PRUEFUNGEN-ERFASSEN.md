# Originalprüfungen für die Statistik erfassen

Die Seite **Statistik** (`/ap1/statistik`) berechnet die Themengewichtung ausschließlich aus Dateien in `src/data/archive/exams/`. Ohne solche Dateien bleibt die Statistik leer – es werden keine Werte geschätzt.

## Rechtlicher Rahmen

Die AP1-Aufgabensätze der ZPA Nord-West sind urheberrechtlich geschützt und werden über den u-form Verlag vertrieben. Für die Statistik genügen **Metadaten**: Aufgabennummer, Punkte, Themenzuordnung, Aufgabentyp. Aufgabentexte, Lösungen oder Abbildungen gehören **nicht** in das Projekt, solange keine ausdrückliche Nutzungserlaubnis vorliegt – insbesondere nicht in eine öffentlich erreichbare Version.

## Vorgehen

1. `src/data/archive/exams/_vorlage.example.json` kopieren, z. B. nach `ap1-2025-herbst.json` (ohne Unterstrich am Anfang – Dateien mit `_` werden ignoriert).
2. Felder ausfüllen:
   - `sessionId` muss in `src/data/archive/years.json` existieren (z. B. `2025-herbst`).
   - `region`: `bund` (ZPA) oder `bw` (Baden-Württemberg).
   - Je Teilaufgabe `nr`, `punkte`, `themen` (IDs aus `src/data/topics.json`) und optional `typ`.
3. `npm run validate` – meldet unbekannte Themen oder Sessions.
4. `npm run dev` bzw. `npm run build` – Statistik, Archiv-Jahresseite und Jahresvergleich werden automatisch aktualisiert.

## Wie gerechnet wird

- Hat eine Aufgabe mehrere Themen, werden ihre Punkte gleichmäßig verteilt.
- „In Prüfungen“ zählt, in wie vielen verschiedenen Prüfungen ein Thema mindestens einmal vorkam.
- Die Seite zeigt immer die Zahl der ausgewerteten Prüfungen als Datenbasis.

Die Rechenlogik ist in `src/lib/stats.ts` implementiert und in `tests/stats.test.ts` mit synthetischen Testdaten abgesichert.
