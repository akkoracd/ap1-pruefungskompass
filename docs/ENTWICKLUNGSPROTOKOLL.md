# Entwicklungsprotokoll – AP1 Prüfungskompass

## v1.0 – 5. Dezember 2026: Neustart als gemeinsame App

**Ausgangslage:** Der Code der Lernplattform v0.3 (Astro) war nicht mehr verfügbar. Gleichzeitig gab es zwei fertige Einzel-Trainer (Dateneinheiten, IPv4 & Subnetting). Ziel: alles in **einer** umfangreicheren App zusammenführen, als Website und als PC-Version.

### Entscheidungen
- **Vite + TypeScript, ohne Framework**: wenig Abhängigkeiten, schnell, gut testbar.
- **Hash-Routing** und **Single-File-Build** (vite-plugin-singlefile): Die PC-Version ist eine einzige HTML-Datei und läuft per Doppelklick offline.
- **Trainer bleiben eigenständig** und laufen im iframe (srcdoc). Sie bleiben beim Seitenwechsel erhalten, übernehmen das Design und melden ihre Statistik.
- **Lernstand lokal** (`localStorage`) hinter `ProgressStore` mit Export/Import.
- Astro (v0.3) wurde nicht übernommen. Für SEO ist Vorrendern der Kapitel als nächster Schritt geplant.

### Neu
- Startseite mit „nächstem Schritt“ (Empfehlung aus Schwächen, fälligen Karten, ungelesenen Kapiteln), Prüfungs-Countdown, Bereichsübersicht
- Lernthemen mit Filter nach Bereich und Volltextsuche
- Kapitelseiten mit Merke-/Achtung-/Beispiel-Boxen, „gelesen“-Status, Verweisen auf Aufgaben, Karten und Trainer
- Übungsaufgaben: Runden à 10, sofortige Rückmeldung, Modus „nur neue & falsche“, Wiederholung der Fehler
- Karteikarten (Leitner, 5 Fächer: täglich / 1 / 3 / 7 / 14 Tage)
- Prüfungssimulation: 20 Aufgaben, 30 Minuten, Navigation + Markieren, läuft beim Seitenwechsel weiter, Auswertung je Bereich, IHK-Note, Verlauf
- Fortschritt & Sicherung: Statistik je Bereich, Trainer-Statistik, Kapitelstatus, Prüfungstermin, Export/Import/Zurücksetzen
- Hell/Dunkel für die ganze App inkl. Trainer, Handy-Ansicht mit Menü
- PC-Paket: Starter (Edge/Chrome-App-Fenster), Desktop-Verknüpfung mit Icon, LIESMICH

### Inhalte
- 18 Kapitel: PC-Komponenten, RAID, USV & Strom, Ergonomie & Green IT, OSI & Ports, IPv4 & Subnetting, IPv6, Dateneinheiten & Übertragungszeit, Netzwerkgeräte/VLAN/PoE/WLAN, Schutzziele & Verschlüsselung, DSGVO, Datensicherung, Schreibtischtest, ERM & SQL, Betriebssysteme/Virtualisierung/Lizenzen, Nutzwertanalyse, Kalkulation, Projektmanagement & Netzplan
- 97 Übungsaufgaben, 78 Karteikarten

### Tests
- 32 Unit-Tests (Zahlen lesen, Bewertung, Notenschlüssel, Leitner, Lernstand/Export/Import, Inhaltsprüfungen, Simulation)
- 24 Browser-Prüfungen (Navigation, Suche, Üben, Karten, Simulation, Trainer, Design, Sicherung, Handy) – ohne Konsolenfehler
- Typprüfung ohne Fehler

### Offen / nächste Schritte
- Inhalte aus v0.3 wieder ergänzen (z. B. UML, Struktogramm-Übungen, Change Management, Teamarbeit, Englisch, Zeichencodierung, PowerShell/AD)
- Offene Aufgaben (Freitext) mit Musterlösung und Bewertungskriterien
- Weitere Trainer: Netzplan, Nutzwertanalyse, Übertragungszeit, RAID/USV-Rechner
- SEO: Kapitel als eigene, vorgerenderte HTML-Seiten
- Veröffentlichung (z. B. Netlify)
