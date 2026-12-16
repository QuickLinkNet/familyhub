# 07 · Abnahme – „wasserdicht“

Die Umsetzung gilt erst als fertig, wenn **alle** Punkte erfüllt sind und der Nachweis (Testlauf, Screenshot oder Messwert) im PR steht.

## A. Automatische Gates (CI muss grün sein)

| # | Prüfung | Werkzeug | Kriterium |
|---|---|---|---|
| A1 | Build | `npm run build` | ohne Fehler und ohne neue TS-Warnungen |
| A2 | Unit/Komponenten | `npm run test` (Vitest) | 100 % grün. Jedes neue Atom/Molekül/Organismus hat ≥ 1 Test (Render + A11y-Attribute + Zustände leer/laden/Fehler) |
| A3 | Charakterisierung | Vitest/Playwright aus Phase 0 | unverändert grün, d. h. keine Funktionsregression |
| A4 | Visueller Vergleich | Playwright `toHaveScreenshot` mit Demo-Datensatz + `?now=2026-12-09T15:42` | Übersicht 1920 × 1080, Wand 1280 × 800, Mobile 390 × 844, jeweils hell; Abend-Desktop/-Mobile, Nacht-Wand. Toleranz `maxDiffPixelRatio: 0.03` gegenüber **den Referenz-Baselines, die nach Abnahme durch den Product Owner eingefroren werden**. Erstvergleich gegen `reference/*.webp` per Augenmaß dokumentieren (siehe B) |
| A5 | Barrierefreiheit | `@axe-core/playwright` auf allen Routen, hell + dunkel | 0 Verstöße „serious/critical“ |
| A6 | Kontrast-Tokens | `node design/atelier/tools/contrast-check.mjs` | alle Paare erfüllen ihr Soll |
| A7 | Keine Hex-Farben in Komponenten | `node design/atelier/tools/no-raw-colors.mjs src/components src/features` | 0 Treffer (Ausnahmen nur in `src/theme/**`) |
| A8 | Dateigröße | Skript im selben Tool | keine `.tsx/.ts` unter `src/components`, `src/features` > 200 Zeilen (bestehende Ausnahmen in einer Allowlist dokumentieren) |
| A9 | Bundle | `vite build` Report | Atelier-Anteil < 25 kB gzip, Fonts ≤ 180 kB WOFF2 gesamt |
| A10 | Lighthouse (Mobile, Übersicht, Demo-Daten) | `@lhci/cli` | Performance ≥ 90, Accessibility ≥ 98, Best Practices ≥ 95; CLS < 0,05 |
| A11 | PHP-Backend | bestehender CI-Job | unverändert grün; eine Whitelist-Erweiterung (`MEMORIES`, `MEALS`, `SHOPPING`) hat einen Smoke-Test |

## B. Manuelle Abnahme gegen die Referenzbilder

Die Seiten jeweils mit Demo-Datensatz öffnen und nebeneinander mit der Referenz vergleichen.

- [ ] **01 Desktop hell:**
  - Sidebar (Gruppen, Zähler, Profil-Kachel)
  - Begrüßung mit Handschrift-Namen + Pinselstrich, Zweig + Sonne
  - Header-Aktionen
  - Tagesband mit 5 Spuren, Jetzt-Linie, Typen
  - grüne „Als Nächstes“-Karte mit Kringel
  - 8 Karten in 2 Reihen
- [ ] **02 Wand hell:** Rail, Uhr 72 px, „Heute“ mit Highlight-Kachel, „Wer macht was?“ 3 Spalten mit Ringen, rechte Spalte Essen/Einkauf/Zettel
- [ ] **03 Mobile hell:** Header, Filterchips, Highlight-Karte, Heute-Liste, Meine Aufgaben, Tab-Leiste mit FAB
- [ ] **04–06 Abend/Nacht:** Farben laut Tokens; Nacht ohne Glas-Blur
- [ ] **07 Board:** jede Komponente und jeder Zustand auf `/dev/atelier-board` vorhanden
- [ ] Logo, Favicon, PWA-Icon (Android maskable, iOS apple-touch) korrekt
- [ ] Alle übrigen Seiten folgen der Seitenvorlage, keine Seite sieht noch „alt“ aus
- [ ] Keine erfundenen Inhalte: Elemente ohne Daten sind ausgeblendet

## C. Funktions-Checkliste (darf sich nicht verändert haben)

- [ ] Login, Profilwahl, Abmelden, Setup-Assistent, Join per QR
- [ ] Rollen: Administration nur für ADMIN sichtbar und erreichbar; Kinderrechte unverändert
- [ ] Dashboard-Karten: Auswahl/Reihenfolge aus „Ansicht & Ruhezeiten“ wirkt; Ruhezeiten wirken
- [ ] Kalender: alle 5 Ansichten, Filter, Suche, Serien, Erinnerungen, Google-/ICS-Quellen
- [ ] Aufgaben, Routinen, Haushalt: abhaken (inkl. Punkte), anlegen, bearbeiten, löschen
- [ ] Einkauf/Listen: Quick-Add, abhaken, Transfer aus Rezept
- [ ] Essensplan/Rezepte, Pinnwand, Schule, Ziele, Schätze (einlösen, Bonus), Erinnerungen (Upload, Lightbox, Freigabe-Links)
- [ ] Wandmodus: Zeitplan/Nacht (nur Nachtuhr), Override (gedimmte Tafel wie Referenz 05, nicht hell), Wake-Lock, Erinnerungston, Idle-Start und -Rückkehr, Präsentationseinstellungen (Grußtext, Wetter, Fotos)
- [ ] PWA installierbar, Offline-Hinweis, Push/Browser-Benachrichtigungen
- [ ] Backups, Archiv, Google-Setup, Geräteverwaltung im Admin

## D. Geräte-Matrix

| Gerät | Browser | Prüfen |
|---|---|---|
| Windows/Mac Desktop 1920 × 1080 & 1366 × 768 | Chrome, Firefox, Safari, Edge | Layout, Glas, Hover, Tastatur |
| iPhone 13/15 (390 × 844), iPhone SE | Safari | Safe-Area, Tab-Leiste, Sheets, `-webkit-backdrop-filter` |
| Android Mittelklasse | Chrome | Performance, maskable Icon |
| iPad / Android-Tablet quer & hoch | Safari/Chrome | Rail, Touch-Ziele 56, Hochformat-Layout |
| **Raspberry Pi 4** + 1080p-Display | Chromium Kiosk | `perf=lite` automatisch aktiv, ≥ 50 fps, Nacht-Schema, 24-h-Dauerlauf ohne Speicherwachstum > 50 MB |
| Windows-Kontrastmodus | Edge | `forced-colors`-Regeln |
| Screenreader | NVDA + Firefox, VoiceOver iOS | Übersicht, Aufgabe abhaken, Termin anlegen |

## E. Definition of Done pro PR

- Beschreibung mit Screenshots vorher/nachher (hell + dunkel, Desktop + Mobile)
- Tests ergänzt, alle Gates grün
- Keine Änderung an API-Dateien ohne Begründung
- Keine neue Abhängigkeit außer den in `03 §5` erlaubten
- Code: TypeScript strikt, keine `any`, keine Inline-Hex, Dateien < 200 Zeilen, Komponenten in der passenden Atomic-Ebene
