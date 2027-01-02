# FamilyHub · Design-Handoff „Atelier“ (v1.0, 09.12.2026)

Freigegebenes neues Standard-Design: **Ruhe & Kreativität**. Mattes Glas auf Aquarell-Papier, Salbei/Ton/Butter, Instrument Serif + Nunito Sans + Caveat, wenige handgezeichnete Akzente.

## So geht's los

1. Dieses Paket liegt im Repo `QuickLinkNet/familyhub` auf `master` unter `design/atelier/` und ist der **Single Point of Truth**. Einstieg: `ansicht.html` im Browser öffnen.
2. Die umsetzende KI bekommt `START-NACHRICHT.md` (App) bzw. `START-NACHRICHT-LOGIN.md` (Login). Sie zieht vor jeder Phase den neuesten Stand von `master` und meldet sich nach jeder Phase zur Abnahme.
3. Änderungen am SPOT macht nur der Auftraggeber. Jede Änderung steht in `CHANGELOG.md`.

## Inhalt

| Pfad | Was |
|---|---|
| `00-MASTER-PROMPT.md` | Kompletter Umsetzungsauftrag inkl. Regeln & Abnahme |
| `reference/01–03` | Freigegebene Screens hell: Desktop 1920 × 1080, Wand/Tablet 1280 × 800, Mobile 390 × 844 |
| `reference/04–06` | Abend (Desktop, Mobile) & Nacht (Wand) |
| `reference/07-komponentenboard.webp` | Alle Bausteine & Zustände |
| `reference/08–12` | Login „Willkommen zuhause!“: Desktop, Tablet, Mobile, Abend, Board → `specs/08-login.md` |
| `reference/126–129` | Login am Handy „Die Haustür“: hell, Abend, neues Handy & PIN, Profilauswahl (ersetzt das Karussell aus 10) → `specs/08-login.md` Abschnitt 9 |
| `reference/13–14` | Essensplan „Wochentisch“: Desktop, Mobile → `specs/09-essensplan.md` |
| `reference/15–20` | Pinnwand „Zettelwand“: Desktop, Mobile, je Abend, Zustände & Rechte, Maßreferenz → `specs/10-pinnwand.md` |
| `reference/21–26` | Einkauf „Marktzettel“: Desktop, Mobile, je Abend, Zustände & Rechte, Maßreferenz → `specs/11-einkauf.md` |
| `reference/27–32` | Aufgaben & Routinen „Tageslauf“: Desktop hell/Abend, Tablet 800 × 1280, Mobile hell + Abend, Zustände & Rechte, Maßreferenz → `specs/12-aufgaben.md` |
| `reference/33–38` | Kalender „Wochenblatt“: Desktop hell/Abend, Mobile hell + Abend, Tablet 800 × 1280, Ansichten/Zustände & Rechte, Maßreferenz → `specs/13-kalender.md` |
| `reference/39–44` | Schule „Ranzen“: Desktop hell/Abend, Mobile hell + Abend, Tablet 800 × 1280, Zustände & Rechte, Maßreferenz → `specs/14-schule.md` |
| `reference/45–51` | Rezept: Formular hell/Abend, Neues Gericht mit Symbolen, Detail hell/Abend/ohne Foto, Mobile → `specs/09-essensplan.md` §8 |
| `reference/52–57` | Haushalt „Unser Zuhause“: Desktop hell/Abend, Mobile hell + Abend, Tablet 800 × 1280, Zustände & Rechte, Maßreferenz → `specs/15-haushalt.md` |
| `reference/58–63` | Ziele & Schätze: Desktop, Mobile und Tablet je hell + Abend, Zustände & Rechte, Maßreferenz → `specs/16-ziele-schaetze.md` |
| `reference/64–69` | Erinnerungen: Alben und Album (Desktop, Mobile, Tablet je hell + Abend), Vollbild, Zustände & Rechte, Maßreferenz → `specs/17-erinnerungen.md` |
| `reference/70–75` | Familie & Einstellungen: Desktop, Mobile und Tablet je hell + Abend, Zustände & Rechte, Maßreferenz → `specs/18-familie-einstellungen.md` |
| `reference/76–80` | Listen: Desktop, Mobile und Tablet je hell + Abend, Zustände & Rechte, Maßreferenz → `specs/19-listen.md` |
| `reference/81–85` | Hilfe & Administration: Desktop, Mobile und Tablet je hell + Abend, Zustände & Rechte, Maßreferenz → `specs/20-hilfe-administration.md` |
| `reference/86–90` | Haustür (Einrichtung, Handy verbinden, geteilte Alben, 404): Desktop, Mobile, Tablet, Zustände, Maßreferenz → `specs/21-haustuer.md` |
| `reference/91–94` | Mein Tag, Startseite für Kinder : Desktop, Mobile, Tablet, Zustände → `specs/22-mein-tag.md` |
| `reference/95–98` | Rücksitz-Quiz: Setup Desktop, Frage Desktop, Ergebnis Mobile und Frage Mobile mit fiktiven Demo-Personen → `design/screens/ruecksitz-quiz/` |
| `reference/101–102` | Lernspiel-Pitches: Vollbild-Spielansichten für Zahlen-Safari (5 Jahre) und Schatzcode (2. Klasse) → `design/pitches/lernspiele/` |
| `reference/103–106` | Kartenkasten, Bild pro Aufgabe, Familienregeln: Desktop, Mobile, Tablet, Zustände → `specs/23-kartenkasten.md` |
| `reference/107–110` | Die Tafel (Wochenraster mit Magneten): Desktop, Wand, Mobile, Zustände → `specs/23-kartenkasten.md` §12 |
| `reference/111–117` | Heimkino: Filme, Serien, Eintragen, Detail, Treffer, Rückblick, Handy → `specs/24-heimkino.md` |
| `reference/118–120` | Rezept-Magnet (Entwurf): Fangen, Treffer, Handy → `specs/25-rezept-magnet.md` |
| `reference/121–123` | Leer? Piep! (Entwurf): Handy, Einkauf mit Bildern, Anleitung für Scanner und Magnet → `specs/26-scanner.md` |
| `reference/130–133` | Wochenplaner „Unsere Woche“: PC, Handy, Wand, Abend → `specs/33-wochenplaner.md` |
| `ansicht.html` | **Single Point of Truth** – Brand Guide (CI/CD): Logo, Farben, Schrift, Formen, Bausteine, Icons, Doodles, Bewegung, Ton + alle Screens |
| `tokens/atelier.tokens.json` | Alle Design-Tokens (hell/dunkel/nacht, 8 Familienfarben, Typo, Abstände, Glas, Motion, Layout) |
| `tokens/atelier.preset.ts` | Fertiges MUI-Preset → `src/theme/atelier/atelierPreset.ts` |
| `tokens/atelier.css` | Globale CSS-Schicht (Variablen, Szene, Glas + Fallbacks, Doodle-Animation) |
| `assets/` | Logo (farbig, mono), Favicon, PWA-Icons (192/512/maskable/apple-touch), Grain-Textur, Szenen-Linien, 7 Doodles |
| `specs/01-design-grundlagen.md` | Die 7 Regeln, Farbe, Schrift, Formen, Logo, Tonalität |
| `specs/02-komponenten-mapping.md` | MUI-Overrides, Atome/Moleküle/Organismen, Bestand → Neu, jedes Widget mit Datenquelle & Regeln |
| `specs/03-responsive-performance.md` | Breakpoints, Desktop/Tablet/Wand/Mobile, Hoch-/Querformat, Raspberry-Pi-Leistungsmodus |
| `specs/04-motion.md` | Bewegung, Choreografie, Reduced Motion |
| `specs/05-barrierefreiheit.md` | WCAG 2.2 AA (geprüfte Kontraste), Tastatur, Screenreader, Touch |
| `specs/06-migration-umsetzungsplan.md` | 8 Phasen, Rollback, was sich NICHT ändern darf |
| `specs/08-login.md` | Login-Seite: Aufbau, Zustände, A11y, Komponenten, Abnahme |
| `specs/09-essensplan.md` | Essensplan: Wochentisch, Heute, Woche im Blick, Regal, Rezept-Ansicht, Abnahme |
| `specs/10-pinnwand.md` | Pinnwand: Zettel, Farben/Arten, Filter, Anpinnen/Bearbeiten/Abnehmen, Rechte, Maße, Abnahme |
| `specs/11-einkauf.md` | Einkauf: Listen, Quick-Add, Bereiche, Abhaken/Rückgängig, Bearbeiten, Rechte, Maße, Abnahme |
| `specs/12-aufgaben.md` | Aufgaben & Routinen: Tageszeiten, Routinen-Karten, Aufgabenzeile, Zuständigkeit, Sterne, Eltern-Check, Rückgängig, Formulare, Rechte, Maße, Abnahme |
| `specs/13-kalender.md` | Kalender: 5 Ansichten, Termin im Raster, Vorschau, Formular, Serien, Privat, Filter/Standard, Suche, Rechte, Maße, Abnahme |
| `specs/14-schule.md` | Schule: Stundenplan, In den Ranzen, Hausaufgaben & Tests, Formulare, Bearbeiten-Modus, Fachfarben, Rechte, Maße, Abnahme |
| `specs/15-haushalt.md` | Haushalt: Haus mit 6 Zimmern, Heute dran, Verteilung, Formular, Rückgängig, Rechte, Maße, Abnahme |
| `specs/16-ziele-schaetze.md` | Ziele & Schätze: Weg, Sternengläser, Wunschregal, Sternenbuch, Rückgängig, Rechte, Maße, Abnahme |
| `specs/17-erinnerungen.md` | Erinnerungen: Fotostapel, Rückblick, Album, Vollbild, Hochladen, Teilen, Rechte, Maße, Abnahme |
| `specs/18-familie-einstellungen.md` | Familie & Einstellungen: Familienbild, Person, Handy verbinden, Geräte, Vorschau sortieren, Ruhezeit, Rechte, Maße, Abnahme |
| `specs/19-listen.md` | Listen: Regal, Heft, Schreibzeile, Personen-Filter, Nochmal benutzen, Rechte, Maße, Abnahme |
| `specs/20-hilfe-administration.md` | Hilfe & Administration: Faltblatt, Themen, Suche, Schaltkasten, Lampen, sechs Felder, Rechte, Maße, Abnahme |
| `specs/21-haustuer.md` | Haustür: Haus, Einrichtung, Schlüssel, Post mit PIN, geteilte Alben, Warten, 404, Maße, Abnahme |
| `specs/22-mein-tag.md` | Mein Tag: Kinder-Start, was Kinder sehen und was nicht, Abhaken, Sternenglas, Zeitleiste, Abend |
| `specs/23-kartenkasten.md` | Die Tafel, Kartenkasten (127 Karten, 7 Farbgruppen, Für wen/Als), Bild pro Aufgabe, Familienregeln mit Lob statt Abzug |
| `specs/24-heimkino.md` | Heimkino nur für Erwachsene: Merkliste, Dringlichkeit, Folgenstand, Kinoabend, Noten, Rückblick, TMDB |
| `specs/25-rezept-magnet.md` | Rezept-Link fangen, Zutaten sortiert, alle wischen, Treffer in Plan und Einkauf |
| `specs/26-scanner.md` | Strichcode scannen, Einkaufsliste mit Bildern, eigenes Produktgedächtnis, Anleitung mit Probe-Code |
| `specs/27-geteilte-links.md` | Alle geteilten Album- und Familienlinks an einem Ort: kopieren, ändern, verlängern, beenden |
| `specs/28-zahlenfunken.md` | Zahlenfunken nach den Regeln des Zettelspiels: Paare, Plus, Punkte, drei Feldgrößen |
| `specs/29-musik.md` | Musik: Plattenspieler, Liederliste, kleine Leiste, Hochladen und Zuordnen durch Eltern |
| `specs/32-verliebte-zahlen.md` | Zweite Spielart in Zahlenfunken: Zielzahl aussuchen, Nachbarn auflösen, Zahlen rutschen nach |
| `specs/33-wochenplaner.md` | Wochenplaner mit Bildmagneten: jeder Magnet ist ein Termin, „Wer ist wo?“, Überraschung |
| `START-NACHRICHT-LOGIN.md` | Fertige Nachricht für die Login-KI |
| `specs/07-abnahme-checkliste.md` | Automatische Gates + manuelle Abnahme + Geräte-Matrix |
| `tools/contrast-check.mjs` | Prüft alle Token-Kontraste (aktuell: 50/50 bestanden) |
| `tools/no-raw-colors.mjs` | Verhindert harte Farben & Dateien > 200 Zeilen |
| `mockups-source/` | HTML/CSS-Quellen der Referenzbilder (Maßreferenz) |

## Kernentscheidungen

- **Ein Design:** Atelier ist das einzige Design, hell, dunkel und für die Nacht. Keine API-/DB-Änderung (einzige mögliche Ausnahme: 3 neue Karten-IDs in einer Backend-Whitelist).
- **Nichts wird erfunden:** Elemente ohne echte Daten werden ausgeblendet.
- **Glas mit Fallback:** Raspberry Pi & schwache Geräte bekommen automatisch deckende Flächen (sieht fast gleich aus, kostet nichts).
- **Familienfarben:** 8 feste, kontrastgeprüfte Töne; alte DB-Farben werden nur in der Darstellung gemappt.
