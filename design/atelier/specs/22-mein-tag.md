# 22 · Mein Tag: die Startseite für Kinder

Vom Product Owner am 18.12.2026 freigegeben (Bilder 91–94). Die drei Punkte in Abschnitt 12 sind Vorschläge von Claude und gelten, solange der Product Owner nicht widerspricht.

**Verbindliche Bilder:**
- `reference/91-meintag-desktop-1920x1080.webp`: Startseite hell und Abend
- `reference/92-meintag-mobile-390x844.webp`: Handy hell, abgehakt, Abend
- `reference/93-meintag-tablet-800x1280.webp`: Kindertablet hell und Abend
- `reference/94-meintag-zustaende.webp`: abgehakt, alles geschafft, frei

**Mockup-Quellen:** `mockups-source/meintag.html`, `meintag-tablet.html`, `meintag-mobile.html`. Gemeinsam: `meintag.css`, `meintag.js`. Baut auf `atelier.css`, `aufgaben.css` (Akzentfarben) und `sterne.css` (Stern, Toast) auf.
Parameter: `?state=abgehakt|geschafft|frei`, `?theme=dark` (Abend, 19:40 Uhr).

Werte daraus ablesen, den Code nicht kopieren.
**Route:** `/` für Profile mit Rolle `CHILD`. Eltern und Admins sehen weiter ihre Übersicht. Neuer Ordner `src/features/kid-home/`.

## 0. Was bleibt

- **Rollen und Login bleiben.** `CHILD` meldet sich wie heute mit PIN an. Der Server prüft Rechte wie bisher, die Seite blendet nur aus.
- **Daten kommen aus den vorhandenen Endpunkten:** Aufgaben und Routinen, Sterne und Wunschregal, Kalender, Schule, Essensplan, Ziele. Neu ist nur, dass die Abfragen auf das angemeldete Kind gefiltert werden.
- **Keine neuen Berechtigungen.** Was ein Kind heute schon darf (eigene Aufgaben abhaken, Wunsch einlösen anfragen), darf es weiter. Nichts kommt dazu.

## 1. Ziel und Nutzungsszenario

Paul (8) nimmt morgens das Familientablet oder sein Handy und sieht auf einen Blick: Was muss ich heute tun, was passiert heute, wie viele Sterne habe ich. Er liest wenig, er tippt viel. Abends sieht er nur noch, was bis zum Schlafen fehlt.

**Leitsätze:** Groß statt viel. Ein Bild neben jedem Wort. Abhaken fühlt sich gut an. Nichts, was ein Kind kaputt machen oder peinlich finden könnte.

## 2. Was ein Kind sieht und was nicht

| Sieht | Sieht nicht |
|---|---|
| Eigene Aufgaben und Routinen, abhaken | Aufgaben der Geschwister |
| Eigenes Sternenglas, nächster Wunsch | Sternestand der Geschwister, Ranglisten |
| Eigene Termine heute, Familientermine | Inhalt privater Elterntermine (nur „Termin von Mama“, Schloss) |
| Hausaufgaben, nächster Schultag, Ferien-Countdown | Noten, Elternnachrichten der Schule |
| Was es heute und morgen zu essen gibt | Essensplan bearbeiten, Rezepte |
| Familienziel mit Fortschritt | Ziele anlegen oder löschen |
| Album ansehen | Hochladen, Teilen, Löschen, Freigabelinks |
| | Administration, Familie, Backup, Einstellungen, Handy-Link, QR-Code |

## 3. Informationsarchitektur

**Navigation mit 4 Punkten** (Desktop und Tablet zusätzlich „Album“):
Heute · Aufgaben · Sterne · Schule.
Emoji statt Strich-Icon, Beschriftung 17 px fett (Desktop) bzw. 12 px fett (Mobile).

**Seitenfolge auf der Startseite** (Wichtigstes zuerst, auf allen Breiten gleich):
1. Gruß mit Name, Datum, Wetter
2. Meine Aufgaben (Einzelaufgaben, dann Routinen der Tageszeit)
3. Mein Sternenglas mit nächstem Wunsch
4. Mein Tag (Zeitleiste)
5. Schule, Essen, Familienziel (nur Desktop/Tablet sichtbar ohne Scrollen)

## 4. Desktop-Aufbau (≥ 1101)

- **Seitenleiste 260 px:** Logo, Profilkarte (Avatar 84 px, Name in Display-Schrift, Sterne-Chip), Navigation (Zeilen 58 px), unten „Nicht Paul? Profil wechseln“ (führt zum Login).
- **Kopf 104 px:** Eyebrow Datum · Wetter, `h1` 56 px „Guten Morgen, *Paul!*“ mit Kringel. Rechts Ferien-Pille und Glocke.
- **Drei Spalten:** 640 px Aufgaben · flexibel Sternenglas, Schule, Familienziel · 440 px Mein Tag, Essen.
- Abends ersetzt „Morgen“ (nächster Tag in einem Satz) die Essenskarte; Schule verschwindet.

## 5. Tablet- und Mobile-Aufbau

- **Tablet 800 × 1280:** eine Spalte, Aufgaben in voller Breite, darunter Sternenglas und Mein Tag nebeneinander. Untere Leiste 88 px mit 5 Punkten.
- **Mobile 390 × 844:** eine Spalte, Gruß mit Avatar rechts, Ferien-Pille, Aufgaben, Sternenglas (kurz, ohne Knopf), Mein Tag. Untere Leiste 76 px mit 4 Punkten. Die Seite scrollt, Karten schrumpfen nie.

## 6. Bausteine

| Baustein | Inhalt | Wiederverwendung |
|---|---|---|
| `KidGreeting` | Gruß, Datum, Wetter | `PageHeader` mit Kringel |
| `KidTaskList` | Kopf mit Fortschrittsring, Aufgaben, Routinen | Ring aus Aufgaben, Häkchen aus `TaskCheck` |
| `KidTaskRow` | Häkchen 46 px, Emoji, Titel, Sterne-Chip | neu, ≥ 76 px hoch |
| `RoutinePills` | Gruppe mit Pillen 48 px | Routinen-Daten aus Aufgaben |
| `StarJar` | Glas, Zahl, nächster Wunsch, Balken | **dasselbe** Glas wie Schätze (`sterne`) |
| `KidDayTimeline` | Termine des Tages | Kalender-Daten, private Termine maskiert |
| `KidSchoolCard`, `KidMealCard`, `FamilyGoalCard` | je eine kleine Karte | Daten aus Schule, Essen, Ziele |
| `KidNav` | Seitenleiste bzw. untere Leiste | `AppShell` mit Kinder-Menü |

Jede Datei unter 200 Zeilen.

## 7. Aufgaben abhaken

- **Ziel:** ganze Zeile ist Tippfläche (mind. 76 × 76 px Häkchen-Bereich).
- **Abhaken:** Häkchen wird grün, Titel durchgestrichen, kleiner Konfetti-Kranz (8 Punkte, 600 ms), Sterne-Chip wechselt auf Grün. Toast „Super! +3 Sterne“ mit „Rückgängig“ (6 s).
- **Sternenglas** zählt sofort hoch und zeigt kurz „+3 gerade eben“.
- **Alles geschafft:** Kopf wird „Alles *geschafft!*“, Pokal-Karte „Super gemacht, Paul! Heute verdient: +6 Sterne“, Konfetti über der Karte.
- **Frei:** keine Aufgaben → Ballon, „Heute hast du frei!“.
- Routinen der aktuellen Tageszeit stehen oben (abends „Abends“ vor „Morgens“).
- Bei `prefers-reduced-motion` kein Konfetti, nur Farbwechsel.

## 8. Mein Tag (Zeitleiste)

- Termine, an denen das Kind teilnimmt, plus Familientermine. Vergangene blass, laufender mit blauem Rand „Jetzt“, nächster mit grünem Rand „Als Nächstes“.
- Wer fährt oder begleitet: Avatar rechts.
- **Private Elterntermine:** nur Uhrzeit, „Termin von Mama“, Schloss, gestrichelter Rand. Kein Titel, kein Ort.
- Abends nur noch kommende Termine; Fußzeile „Morgen: Samstag, keine Schule 🎉“.

## 9. Sternenglas und Wünsche

- Glas füllt sich bis zum nächsten Wunsch. Zahl 76 px Display.
- Reicht es, wird der Knopf primär: „🎬 Wunsch einlösen“. Einlösen schickt eine Anfrage an die Eltern (wie heute in Schätze), es zieht nicht sofort ab.
- Keine Geschwister-Gläser auf dieser Seite.

## 10. Abendmodus

Ab 18 Uhr bzw. mit dem Abend-Theme: „Gute Nacht, Paul!“, Mond im Datum, Abendroutine zuerst, Karte „Morgen“ statt Essen, Schule ausgeblendet.

## 11. Accessibility und Abnahme

- Kontrast ≥ 4.5:1 auf allen Texten, auch abends (`tools/contrast-check.mjs`).
- Häkchen sind `role="checkbox"` mit `aria-checked`, Navigation mit `aria-current`.
- Emojis neben Text sind `aria-hidden`; der Text trägt die Bedeutung.
- Tippflächen ≥ 48 px, Aufgaben ≥ 76 px.
- Abnahme: Desktop 1920 × 1080, Tablet 800 × 1280, Mobile 390 × 844, jeweils hell und Abend, plus die drei Zustände.

## 12. Entscheidungen

- **E1 Album:** steht auf Desktop und Tablet im Kinder-Menü (nur ansehen), auf dem Handy nicht.
- **E2 Wunsch einlösen:** Kinder fragen nur an, die Eltern bestätigen. Erst dann werden Sterne abgezogen.
- **E3 Abendmodus:** ab 18 Uhr Ortszeit der Familie.
- **E4 Untere Leiste (28.12.2026):** Sie misst ihre Breite. Ein Ziel braucht am Tablet 84 px, am Handy 52 px. Reicht der Platz nicht, wandern Album, Schule, Tafel, Musik und Sterne in dieser Reihenfolge unter „Mehr“. Heute, Aufgaben und Spiele bleiben immer sichtbar.
- **E5 Profil wechseln (28.12.2026):** fragt vorher nach. „Ich bin Paul“ ist der große Knopf, „Abmelden“ steht leise daneben.
