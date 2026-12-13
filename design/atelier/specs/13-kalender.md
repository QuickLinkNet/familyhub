# 13 · Kalender „Wochenblatt“

Richtung vom Product Owner am 13.12.2026 freigegeben. Die Entscheidungen E1–E7 in Abschnitt 12 sind Vorschläge von Claude und gelten, solange der Product Owner nicht widerspricht.

**Verbindliche Bilder:**
- `reference/33-kalender-desktop-1920x1080.webp`: hell, als Jonas (Admin), Woche, Vorschau „Adventsmarkt“ offen, „Handwerker Heizung“ mit Hover
- `reference/34-kalender-desktop-abend-1920x1080.webp`: Abendmodus, als Paul (Kind): kein „Termin“-Knopf, privater Termin als „Privater Termin“, Vorschau ohne Bearbeiten
- `reference/35-kalender-mobile-hell-abend-390x844.webp`: links hell als Jonas, rechts Abend als Paul (je 390 × 844 bei 2×)
- `reference/36-kalender-tablet-800x1280.webp`: Tablet hochkant als Miriam: „5 Tage“ hell · „Neuer Termin“ · „Zeitleiste“ Abend
- `reference/37-kalender-zustaende.webp`: Monat, Tag, Zeitleiste, Formular (neu, Serie, Google), Vorschau je Rolle, Laden/Fehler/Leer/Suche, Toasts, Rechte, Fokus/Überlappung, 10 × Mobile
- `reference/38-kalender-masse.webp`: **Maßreferenz** (Raster, Termin-Anatomie, Breakpoints, Tablet/Mobile, Schrift)

**Mockup-Quellen:** `mockups-source/kalender.html` (`?theme=dark&as=paul`), `kalender-tablet.html` (`?state=dialog|lanes`, `?theme=dark`), `kalender-mobile.html` (`?state=detail|add|filter|month|empty|load|toast|list`, `&as=paul`, `&theme=dark`), `kalender-board.html`, `kalender-masse.html`; gemeinsam `kalender.css`, `kalender-form.css`, `kalender.js` (Daten), `kalender-grid.js` (Ansichten), `kalender-form.js` (Formular, Vorschau, Toast). Werte daraus ablesen, den Code nicht kopieren.
**Route:** `/calendar` · Feature-Ordner `src/features/calendar/`.

## 0. Was bleibt (nicht anfassen)

- **Daten und API:** `calendarApi.ts`, `useCalendar.ts`, `types/calendar.ts`, die Datenbank, alle PHP-Dateien und Endpunkte bleiben unverändert. Es gibt **keine neue Frontend-Funktion** außer dem verzögerten Löschen (E2), das nur bestehende Hooks nutzt.
- **Ansichten und Profil-Standard:** `day`, `five-day`, `week`, `month`, `timeline` und das Speichern von `calendarView`, `memberIds`, `calendarIds` im Profil bleiben (Texte „Dein Kalenderstandard konnte nicht geladen/gespeichert werden.“).
- **Farben:** `eventColors()` bleibt die einzige Quelle: Personenfarben über `resolveMemberColor()`, ohne Person die Kalenderfarbe. Mehrere Personen = geteilte Linie (wie `eventColorGradient`).
- **Kalendertypen:** `SHARED`, `PERSONAL`, `EXTERNAL` (Abo, nur lesen), `GOOGLE`; Quelle `LOCAL`, `EXTERNAL`, `GOOGLE`, `BIRTHDAY`; `editable` und `writable` entscheiden über Bearbeiten.
- **Google:** Personen, FamilyHub-Erinnerungen und Wiederholungen nur für lokale Kalender (`supportsLocalCalendar`). Texte bleiben: „Profile und FamilyHub-Erinnerungen ordnet ihr lokalen Terminen zu. Google-Termine und ihre Erinnerungen verwaltet Google Kalender.“ und „Wiederholungen verwaltet ihr für Google-Termine direkt in Google Kalender.“ (im Design zu einem Hinweis zusammengefasst).
- **Limits (Server prüft):** Titel 2–140, Ort ≤ 160, Beschreibung ≤ 2000, Ende nach Beginn. Erinnerungen 0 · 15 · 30 · 60 · 120 · 1440 Minuten, Standard 120.
- **Rechte (Server prüft):** Anlegen, Bearbeiten, Löschen nur `ADMIN` und `PARENT` (`requireAdult`, im Frontend `canManage`). Kinder bekommen private Termine maskiert (`maskPrivateEvent`: „Privater Termin“, ohne Ort, Beschreibung, Personen, `editable: false`). Kalender-Abos verwaltet nur der Admin unter `/admin`.
- **Serien:** Bearbeiten und Löschen gelten immer für die ganze Serie (`seriesStartsAt`/`seriesEndsAt`). Es gibt keine Einzel-Ausnahmen.
- **Texte, die bleiben:** „Termin hinzufügen“, „Keine Termine an diesem Tag.“, „Der Tag hat noch Raum für gemeinsame Pläne.“, „Mehrere Zeitpunkte sind möglich. Ohne Auswahl erinnert FamilyHub nicht.“, „Ohne Datum läuft die Serie unbegrenzt.“, „Jedes zweite Wochenende“, „Privat – Kinder sehen nur die belegte Zeit“, „Ruhiger Signalton im Wandmodus“, „Titel, Ort, Kalender oder Person“, alle Fehlertexte.

## 1. Ziel und Nutzungsszenario

Die Seite beantwortet in **zwei Sekunden**: *Was steht diese Woche an, und wer ist dabei?*

- **Morgens (Tablet, Handy):** Was ist heute, was als Nächstes, wann muss wer los. „Als Nächstes“ und die Jetzt-Linie stehen im Blick.
- **Abends (Eltern, Desktop):** Woche planen, Termine anlegen, Serien pflegen, Personen zuordnen.
- **Kinder:** sehen, wann sie Training haben und was die Familie vorhat, ohne etwas zu verstellen.

## 2. Informationsarchitektur

```
/calendar
├─ Kopf: Eyebrow „Kalender · KW 50 · {n} Termine diese Woche“, Titel „Was steht diese Woche an?“
│        Ansicht: Tag · 5 Tage · Woche · Monat · Zeitleiste · Eltern: [Termin]
├─ Leiste: ‹ Heute › + Zeitraum · Personen-Chips (Alle · Jonas (ich) · …) · Suche
├─ Raster der gewählten Ansicht (Woche: 7 Spalten, ganztägig oben, Stunden 7–22)
├─ Rechte Spalte: Als Nächstes · Monat klein · Kalender (ein/aus, „Als Standard merken“, Admin: „Verwalten ›“)
└─ Überlagerungen: Vorschau (Popover/Sheet), Termin-Formular (Dialog/Sheet), Suche, Toast
```

- Ansicht, Personen und Kalender werden wie heute aus dem Profil geladen. Ohne Profilwert: Woche (Desktop), 5 Tage (Tablet), Liste (Mobile), „Alle“, alle aktiven Kalender.
- Die Woche beginnt Montag. Der Zeitraum-Titel ist „7. – 13. Dezember 2026“, Tag „Mittwoch, 9. Dezember“, Monat „Dezember 2026“.
- Personen-Filter zeigt Termine, an denen die gewählte Person beteiligt ist; Termine ohne Person zeigt er, wenn die Person den Kalender besitzt (`ownerMember`), sonst nur unter „Alle“.
- Dashboard-Tagesband (`DayBandCard`, `02 §6`) und Wand bleiben laut `02`, nutzen aber dieselbe Termin-Fläche (`EventChip`) und dieselbe Vorschau.

## 3. Desktop-Aufbau (≥ 1200)

Referenz `33` / `34`, Maße `38` (M1, M2).

- **Raster:** Sidebar 288 · Abstand 28 · Hauptbereich mit Zeilen 92 (Kopf) / 44 (Leiste) / Rest, Abstand 22. Unten Raster `1fr` + rechte Spalte 380 (1200–1599: 320), Abstand 22.
- **Kopf:** Eyebrow, Titel Instrument Serif 46 „Was steht *diese Woche* an?“ (Teil in Caveat, Ton-Farbe, Doodle; Tag: „heute“, Monat: „im Dezember“). Rechts Segment 44 (5 Teile) und Primär „Termin“ 44 (nur Eltern).
- **Leiste:** ‹ 44 · „Heute“ · › 44 · Zeitraum Instrument Serif 26 + Jahr 13/700. Rechts Personen-Chips 44 (Avatar 32, aktiv: weiß + Ring 2), dann Suche 44.
- **Woche (Glas):** Tageskopf 58 (Kürzel 12/800, Zahl Instrument Serif 28, Zähler rechts; heute als Kreis 40). Zeitspalte 58. Ganztägig-Zeile 70 (2 Bahnen à 28, mehrtägige Balken über die Tage). Stundenraster 7–22 Uhr füllt die Höhe; Termine außerhalb erweitern das Raster wie heute. Wochenende leicht getönt, heute weiß 38 %, vergangener Teil von heute schraffiert. Jetzt-Linie 2 px clay mit Punkt und Pille „15:42“, über die übrigen Tage gestrichelt.
- **Termin im Raster (`EventChip`):** siehe Abschnitt 6 und `38` M2.
- **Vorschau (Popover 360):** öffnet neben dem Termin auf der Seite mit mehr Platz, mit Pfeil. Eyebrow „{Kalender} · in 2 Tagen“, Titel Instrument Serif 28, Zeilen Zeit · Ort (+ Zusatz) · Personen-Chips · Erinnerung. Fuß für Eltern: „Bearbeiten“ (Primär), „Duplizieren“, Löschen (Symbol 44). Varianten siehe Abschnitt 7.
- **Rechte Spalte:**
  - **Als Nächstes** (ember-Karte): nächster Termin der gefilterten Personen ab jetzt, Titel Instrument Serif 34, Zeit · Ort, Avatare + Namen, Pille „in 48 Min“ (ab 24 h: „morgen 9:00“). Klick öffnet die Vorschau.
  - **Monat klein:** Kopf mit ‹ ›, Zellen 32, gewählter Zeitraum als Band, heute als Kreis, bis 3 Punkte je Tag in Personenfarbe. Klick auf einen Tag springt dorthin.
  - **Kalender:** Zeilen 40 mit Kästchen 22 in Kalenderfarbe (aus = nur Rand), Name 14/700, Typ 12/600 („Gemeinsam“, „Persönlich“, „Google · ohne Personen“, „Abo · nur lesen“, „Automatisch“), Link-Symbol bei Abo/Google. Fuß: Zusammenfassung „Woche, Alle, alle 6 Kalender“ + Link „Als Standard merken“ (erscheint nur, wenn die Auswahl vom Standard abweicht, sonst „Standard“ mit Haken).

## 4. Tablet- und Mobile-Aufbau

**Tablet 600–1199 (Referenz `36`, hochkant 800 × 1280):** eine Spalte, Rand 28, Titel 40. Kopf rechts Suche 52, Kalender-Filter 52 (Sheet mit Kalendern und „Als Standard merken“), „Termin“ 52. Segment 52 + ‹ Heute › 52. Zeitraum Instrument Serif 26. Personen-Chips 52 (Avatar 38), wischbar. Start „5 Tage“ ab heute, Zeitspalte 52, Tageszähler ausgeblendet. Keine rechte Spalte. Termin antippen öffnet die Vorschau als Sheet; Formular als Dialog 640. Navigation unten (80, 7 Ziele, `03 §3`).

**Mobile < 600 (Referenz `35`, Board `37` F):**
- Status 50 → Kopf (Eyebrow „Kalender · KW 50 · 4 heute“, Titel 30 „Was steht *an?*“, rechts Suche 44 + Filter 44) → Segment 40 **Liste · 3 Tage · Monat** → „Dezember 2026“ (Instrument Serif 22) + Heute ‹ › 40 → Wochenstreifen 7 × 66 (Kürzel, Zahl, bis 3 Punkte; heute dunkel; vergangene Tage gedämpft) → Liste des gewählten Tages.
- **Liste:** Abschnittskopf „Heute · Mittwoch, 9.“ + Anzahl. Ganztägige Balken 34. Termin-Zeile: Zeitspalte 50 (Start 13/800, Ende 12/600) + Karte min. 60, Radius 16, Linie links, Titel 15/800 (bricht um), Ort 12,5, Avatare rechts. Vergangene Termine 55 %. Jetzt-Linie mit Pille „jetzt 15:42“ zwischen den Terminen. Danach „Morgen · Donnerstag, 10.“ mit den Terminen des Folgetags.
- **Monat:** Monatsraster im Glas (Zellen 44, Punkte), darunter die Liste des gewählten Tages.
- **3 Tage:** Raster wie Tablet mit 3 Spalten ab dem gewählten Tag, Zeitspalte 44.
- **Sheets:** Termin-Detail (Vorschau als Sheet, Knöpfe 50), Neuer Termin (kompakt: Wiederholung, Erinnerung, Ort/Beschreibung als Zeilen 50, die je ein Unter-Sheet öffnen), Filter „Wen und was zeigen?“ (Personen, Kalender, „Als Standard merken“ + „Fertig“). Radius 30 oben, Griff 40 × 5, Felder 48, Chips 38.
- **Neu:** nur über das globale Plus der Tab-Leiste (`QuickCreateSheet` → „Termin“), kein zweites Plus. Tab-Leiste unverändert, „Kalender“ aktiv. Toast 112 über der Unterkante.

## 5. Abend- und Nachtmodus

- **Abend (`semantic.dark`):** Glas und Hintergrund wie `04`/`06`. Termin-Fläche = Personen-`night` mit 22 % auf `surfaceSolid`, Linie in `night`, Schrift `text.primary`. Heute-Kreis und Monat-heute `night` sage mit dunkler Zahl. Jetzt-Linie `accent.clay` Nacht-Wert (`#e2a98c`-Stufe), Pille mit dunkler Schrift. Rasterlinien weiß 7 %. Popover, Dialog, Sheet = `surfaceSolid` dunkel. Fokus/Auswahl `focus.ring` dunkel (`#b5dbff`).
- **Nacht (`semantic.night`, Tablet/Wand):** wie Abend, **kein Blur**, keine Hover-Schatten, Schraffuren halb so stark.
- Kontraste ≥ 4,5 : 1 für Text (auch Titel auf getönter Termin-Fläche), ≥ 3 : 1 für Linien, Kästchen und Knöpfe (`tools/contrast-check.mjs`).

## 6. Komponentenliste (je < 200 Zeilen, lesbar formatiert)

| Komponente | Ebene | Aufgabe | Ersetzt |
|---|---|---|---|
| `useCalendarFilters` | hook | Ansicht, Personen, Kalender, Zeitraum, Profil-Standard laden/merken | Logik in `CalendarPage` |
| `eventLayout(events)` | util | Überlappungs-Spalten (max. 3, dann „+n“), Ganztägig-Bahnen | Positionslogik in den Ansichten |
| `CalendarHeader` | molecule | Eyebrow, Titel, `ViewSegment`, „Termin“ | gleichnamig (neu gestaltet) |
| `ViewSegment` | atom | Segment 44/52/40, `radiogroup`, Teile je Breakpoint | MUI-Select „Ansicht“ |
| `PeriodNav` | molecule | ‹ Heute › + Zeitraum-Titel | `CalendarPeriodNavigation` |
| `MemberFilterChips` | molecule | Alle + Personen, Mehrfachauswahl, wischbar | Teil von `CalendarFilters` |
| `TimeGrid` | organism | gemeinsames Raster für Tag, 3/5 Tage, Woche und Zeitleiste (Spalten = Tage oder Personen) | `DayCalendar`, `FiveDayCalendar`, `WeekCalendar`, `TimelineCalendar` |
| `AllDayLane` | molecule | Ganztägig-Zeile mit mehrtägigen Balken | – |
| `EventChip` | atom | Termin im Raster: Varianten `regular`, `short` (< 1 h), `past`, `readOnly`, `privateMasked`, `selected`; geteilte Linie | `EventCard` |
| `NowIndicator` | atom | Linie + Pille, alle 30 s (gemeinsam mit `02`) | – |
| `MonthGrid` | organism | Monat groß: max. 3 Einträge, „+n weitere“ | `MonthCalendar` |
| `EventPreview` | organism | Vorschau-Inhalt; Hüllen `EventPopover` (Desktop) und `EventSheet` (Touch) | Direktöffnen von `EventDialog` |
| `NextUpCard` | molecule | Als Nächstes mit Countdown | – |
| `MiniMonth` | molecule | Monat klein mit Band und Punkten | – |
| `CalendarToggleList` | molecule | Kalender ein/aus, Typ, „Als Standard merken“, Admin-Link | Teil von `CalendarFilters` |
| `AgendaList` | organism | Mobile-Liste mit Jetzt-Linie, Abschnitt Morgen | `DayCalendar` (Mobile) |
| `WeekStrip` | molecule | Mobile-Wochenstreifen, `tablist` | – |
| `EventForm` | organism | Formular-Inhalt; Hüllen `EventDialog` (640) und `EventFormSheet` | `EventDialog` (neu gestaltet) |
| `RecurrenceFields` | molecule | Chips Nie · Täglich · Wöchentlich · Monatlich · Jährlich, Intervall, Wochentage, „Bis“ | gleichnamig (neu gestaltet) |
| `EventReminderFields` | molecule | Chips + „Ton an der Wand“ | gleichnamig (neu gestaltet) |
| `CalendarSearch` | molecule | Feld + Trefferliste nach Datum, Treffer markiert | `CalendarSearchField` |
| `UndoToast` | molecule | **gemeinsam** mit Pinnwand, Einkauf, Aufgaben | – |

`CalendarPage` wird zur reinen Zusammensetzung (< 200 Zeilen). Farben nur über `eventColors()` und Tokens, keine Hex-Werte in Komponenten.

### Termin im Raster (`EventChip`, Maße `38` M2)

Radius 12 · Padding 4/8/4/12 · Linie links 4 (mehrere Personen: geteilt) · Fläche Personen-Soft 78 % auf Weiß · Rand 1 weiß 80 % · Abstand zur Spalte 4, zwischen Überlappungen 3. Titel 13,5/800 eine Zeile mit …, ab 2 Std. Höhe umbrechend; Wiederholung mit Symbol 14 davor. Zeit 12/600 tabellarisch. Ort ab 1,5 Std., Avatare 22 ab 2 Std. und mehr als einer Person. Unter 1 Std.: eine Zeile „07:30 Titel“. Vergangen 55 %. Abo/nur lesen: Rand gestrichelt. Privat (Erwachsene): Schloss vor dem Titel. Privat (Kind): „Privater Termin“, Schraffur, keine Personen. Gewählt: Ring 2 `focus.ring`. Läuft gerade oder beginnt in ≤ 30 min: Typ `hot` aus `02` (Linie und Zeit in `urgent`). `soft` (≥ 3 h) gilt nur im Tagesband, nicht im Kalender.

### Termin-Formular (Dialog 640 / Sheet)

Eyebrow („Neuer Eintrag · Mi 9. Dez“ bzw. „Angelegt von Miriam · 2. Nov · Serie“ bzw. „Google · Jonas · Arbeit“), Titel Instrument Serif 30, Schließen 40. Felder in dieser Reihenfolge:
1. **Was steht an?** (Zähler /140)
2. **Wann?** Datum · Beginn · Ende (Labels nur für Screenreader), darunter Schalter „Ganztägig“ (dann nur Datum von–bis). Bei Serien rechts „Gilt für alle Termine der Serie“.
3. **Wiederholung** (nur lokal): Nie · Täglich · Wöchentlich · Monatlich · Jährlich. Wöchentlich: „alle 1 Woche · 2 Wochen“, Wochentage Mo–So als Checkbox-Chips (Kurzwahl Werktage/Wochenende), „Bis offen · Datum …“, Zusammenfassung rechts („Mo + Do, wöchentlich“, „Jedes zweite Wochenende“). Google: Hinweis statt Feldern.
4. **Kalender:** nur `writable`, Chips mit Farbquadrat. Wechsel auf Google leert Personen und Erinnerungen.
5. **Für wen?** (nur lokal) Personen-Chips, Mehrfachauswahl, vorbelegt mit Kalender-Besitzer bzw. mir.
6. **Ort** (/160) und **Beschreibung** (/2000) nebeneinander, optional.
7. **Erinnern** (nur lokal): Zum Start · 15 Min. · 30 Min. · 1 Std. · 2 Std. · 1 Tag, Mehrfachauswahl, Hinweis „ohne Auswahl keine Erinnerung“.
8. Zwei Zeilen mit Schalter: **Ton an der Wand** („leise, respektiert Ruhezeit“, nur mit Erinnerung) und **Privat** („Kinder sehen nur „belegt““).

Fuß: Bearbeiten zusätzlich links „Serie löschen“ bzw. „Löschen“ (Text-Knopf rot); rechts „Abbrechen“ und „Termin anlegen“/„Speichern“. Mobile-Sheet: Wiederholung, Erinnern und Ort/Beschreibung als Zeilen 50 mit Wert und ›, „Ganztägig“ in der Zeile „Wann?“.

## 7. Zustände, Rechte und Interaktionen

### Zustände

| Zustand | So sieht es aus |
|---|---|
| Laden | Raster, Köpfe und Leisten sofort; Termine als Glas-Grau-Blöcke. Kein zentraler Spinner |
| Fehler beim Laden | Hinweis-Leiste „Die Termine konnten nicht geladen werden.“ + [Nochmal]; Profil-Standard-Fehler als gelber Hinweis, Seite bleibt bedienbar |
| Google nicht erreichbar | Hinweis nur an der Kalenderzeile (Symbol + „nicht erreichbar“), übrige Termine bleiben |
| Leere Woche / leerer Tag | Gestrichelte Kachel 🌿, „Noch nichts geplant.“ bzw. „Ein freier Tag.“, „Der Tag hat noch Raum für gemeinsame Pläne.“, Eltern: „Termin hinzufügen“ |
| Filter ohne Treffer | Raster bleibt, Hinweis „Für Paul steht diese Woche nichts an.“ + [Alle zeigen] |
| Suche | Feld 50 mit Fokus, Treffer nach „Diese Woche“ / „Später“ gruppiert: Datumskachel, Linie, Titel mit markiertem Suchwort, Zeit · Ort · Kalender/Personen. Keine Treffer: „Nichts zu „Fuß“ gefunden.“ + [Suche löschen] |
| Viele gleichzeitige Termine | bis 3 nebeneinander, dann Chip „+n“ (öffnet den Tag). Monat: 3 Einträge, dann „+n weitere“ |
| Lange Texte | Titel im Raster mit … (Vorschau zeigt alles), in Liste und Monat umbrechend bzw. … |
| Speichern läuft | „Wird gespeichert …“, doppeltes Absenden gesperrt |
| Gespeichert | Toast „Termin gespeichert · Paul, Lina werden 2 Std. vorher erinnert“ (ohne Erinnerung nur „Termin gespeichert“) |
| Löschen | Termin sofort ausgeblendet, Toast 5 s „„Yoga“ (Serie) gelöscht“ + Rückgängig, DELETE danach (E2) |
| Standard gemerkt | Toast „Ansicht „Woche, Alle“ als Standard gemerkt“ |
| Fehler einer Aktion | Toast im Fehlerstil mit Server-Text, Formular bleibt offen, Eingaben bleiben |

### Rechte in der Oberfläche

| Aktion | Admin | Elternteil | Kind |
|---|---|---|---|
| Ansehen, filtern, Ansicht wechseln, suchen | ja | ja | ja |
| Private Termine im Detail | ja (Schloss am Titel) | ja | nein: „Privater Termin“, schraffiert, Vorschau „Privat: Details sehen nur Erwachsene.“ |
| Termin anlegen, bearbeiten, duplizieren, löschen | ja | ja | nein: kein „Termin“-Knopf, Vorschau ohne Knöpfe + „Termine ändern die Eltern.“, Raster ohne Klick-zum-Anlegen |
| Abo- und Geburtstags-Termine ändern | nein: Vorschau „Aus dem Abo „Schule 3b“, hier nicht änderbar.“ | nein | nein |
| Kalender-Abos und Google verwalten | ja: „Verwalten ›“ führt zu `/admin` | nein: Link fehlt | nein |
| „Als Standard merken“ | ja | ja | ja (eigenes Profil) |

Nicht erlaubte Aktionen werden **ausgeblendet**, nicht ausgegraut. Quellen bleiben `canManage`, `editable`, `writable`. Antwortet der Server trotzdem 403, kommt der Fehler-Toast.

### Interaktionen

- **Desktop:** Termin klicken = Vorschau; Doppelklick oder „Bearbeiten“ = Formular. Klick in eine leere Stunde (Eltern) = „Neuer Termin“ mit dieser Zeit (1 Std.). Ziehen im Raster gibt es nicht.
- **Tastatur:** Pfeiltasten wechseln Tage/Zeiträume, `T` = Heute, `N` = Neuer Termin (Eltern), Enter öffnet, Esc schließt. Fokus wandert innerhalb des Rasters Termin für Termin (Reihenfolge nach Zeit).
- **Touch:** alle Ziele ≥ 44 × 44 (Tablet 52). Kurze Termine im Raster: Trefferfläche nach unten auf 44 erweitert. Wischen links/rechts auf Wochenstreifen und Raster blättert den Zeitraum.

## 8. Responsive Breakpoints

| Breite | Aufbau | Ansichten | Start | Termin öffnen | Formular |
|---|---|---|---|---|---|
| ≥ 1600 | Raster + rechte Spalte 380 | alle 5 | Woche | Popover 360 | Dialog 640 |
| 1200–1599 | Raster + rechte Spalte 320 | alle 5 | Woche | Popover 360 | Dialog 640 |
| 900–1199 | 1 Spalte, „Als Nächstes“ als Zeile über dem Raster, Kalender hinter Filter-Knopf | alle 5 | 5 Tage | Popover 360 | Dialog 640 |
| 600–899 | Tablet hochkant (Referenz `36`) | alle 5 | 5 Tage ab heute | Sheet | Dialog 640 bzw. Vollbreite − 32 |
| < 600 | Mobile | Liste · 3 Tage · Monat | Liste | Sheet | Bottom-Sheet |

Der Profil-Standard gewinnt; ist die Ansicht auf dem Gerät nicht verfügbar, gilt die Start-Ansicht der Zeile (der Standard wird dabei nicht überschrieben). Breakpoints aus `tokens.breakpoint` (`sm 600`, `md 900`, `lg 1200`, plus 1600 wie Pinnwand/Einkauf/Aufgaben).

## 9. Design-Tokens

Es kommen **keine neuen Tokens** dazu.

| Zweck | Token |
|---|---|
| Person / Kalender | `member.palette[]` über `resolveMemberColor()` bzw. `eventColors()`: `.avatar` (Linie, Punkte, Kästchen) · `.soft` (Termin-Fläche, Personen-Chip) · `.text` (Ganztägig-Text) · `.night` (Abend/Nacht) |
| Flächen | `background.surface` (Glas), `background.surfaceSolid` (Popover, Dialog, Sheet), `background.scrim` |
| Text | `text.primary` / `secondary` / `tertiary` |
| Heute, aktiv | `action.primary` (Kreis, Ring 2 an Segment und Chips) |
| Jetzt | `--fh-now` (wie `NowIndicator` in `02`) |
| Läuft/gleich | `urgent.from` → `urgent.to`, `urgent.line` |
| Als Nächstes | `ember`-Fläche wie Dashboard |
| Abo/nur lesen | `border.strong` gestrichelt |
| Hinweis | `status.info` / `status.infoSoft` |
| Fokus, Auswahl | `focus.ring` 2 px, Abstand 3 |
| Fehler | `status.error`, `status.errorSoft`; Toast `action.strong` |
| Maße | `radius.card` 26, `radius.md` 18, `radius.control` 12, `size.touchTarget` 44 |

## 10. Accessibility

- **Struktur:** `h1` Seitentitel, Raster als `grid` mit Spaltenköpfen (`columnheader` = Tag bzw. Person), Termine als `button` mit Zusammenfassung „Adventsmarkt, Freitag 18:30 bis 21:00, Marktplatz, mit Jonas, Miriam, Paul, Lina, Ida, Serie“. Ansicht `radiogroup`, Personen `group` mit `aria-pressed`, Wochenstreifen `tablist`.
- **Privat (Kind):** „Privater Termin, belegt, 9:00 bis 12:30“, kein Klick-zum-Bearbeiten.
- **Vorschau:** `role="dialog"` mit Titel, Fokus auf den Titel, Esc schließt, Fokus zurück zum Termin.
- **Formular:** echte Labels (auch für Datum/Beginn/Ende), Zähler per `aria-describedby`, Chips als `radiogroup` bzw. Checkboxen (Wochentage, Personen, Erinnerungen). Fehler `role="alert"` am Feld.
- **Jetzt-Linie:** `aria-hidden`, dafür am Tageskopf „heute, 4 Termine“ und in der Mobile-Liste ein unsichtbarer Trenner „Jetzt 15:42“.
- **Farbe ist nie allein Träger:** Person = Avatar-Buchstabe/Name in Vorschau und Liste, nur lesen = Text in der Vorschau, privat = Schloss + Text, vergangen = Zeit liegt vor der Jetzt-Linie.
- **Größen:** UI-Text min. 12 px (Desktop) bzw. 13 px (Mobile), Touch 44 × 44 (Tablet 52). Caveat nur im Titel-Doodle.
- **Bewegung:** Popover 160 ms, Sheet 220 ms, Zeitraum-Wechsel 200 ms Gleiten. Bei `prefers-reduced-motion` ohne Animation.

## 11. Abnahme-Checkliste

- [ ] Desktop 1920 × 1080 neben `33` (hell, Admin) und `34` (Abend, Kind); Tablet 800 × 1280 neben `36`; Mobile neben `35` (hell + Abend).
- [ ] Demo-Daten wie im Mockup: 19 Termine in KW 50, Kalender Familie · Jonas · Miriam · Jonas · Arbeit (Google, privat) · Schule 3b (Abo) · Geburtstage; Projektwoche Mo–Fr, „Oma wird 75“, „3. Advent“.
- [ ] Desktop, Tablet und Mobile haben je ihr eigenes Layout laut Abschnitt 3, 4 und 8.
- [ ] Alle 5 Ansichten im neuen Stil (Monat `37` A1, Tag A2, Zeitleiste = Spalte je Person A3); Mobile Liste · 3 Tage · Monat.
- [ ] Überlappungen nebeneinander, ab 4 „+n“; mehrtägige Ganztägig-Balken; Jetzt-Linie aktualisiert sich.
- [ ] Vorschau als Popover (Desktop) bzw. Sheet (Touch) mit allen Rollen-Varianten (`37` C2–C4).
- [ ] Formular neu, Serie bearbeiten, Google-Termin (`37` B1, B2, C1) inkl. Wiederholung, Personen, Erinnerung, Privat, Ton.
- [ ] Löschen mit 5 s Rückgängig, DELETE erst danach (auch beim Verlassen der Seite sofort senden).
- [ ] Filter Personen + Kalender, „Als Standard merken“ speichert wie heute im Profil.
- [ ] Suche mit Treffern und ohne Treffer.
- [ ] Rechte: als Kind kein Anlegen/Bearbeiten, private Termine maskiert, kein „Verwalten“; als Elternteil kein „Verwalten“; Abo/Geburtstag nur lesen.
- [ ] Laden, Fehler, leere Woche, leerer Tag, Filter ohne Treffer geprüft.
- [ ] Tastatur und Screenreader laut Abschnitt 10, sichtbarer Fokus überall (`37` E3).
- [ ] Abend und Nacht laut Abschnitt 5; `contrast-check` grün.
- [ ] Farben nur über `eventColors()`/Tokens; keine Hex-Farben in Komponenten (`no-raw-colors.mjs`); alle Dateien < 200 Zeilen.
- [ ] Keine neuen Dependencies, keine API-, Typ- oder PHP-Änderung.
- [ ] `npm run build` grün.

## 12. Entscheidungen (Vorschläge, gelten ohne Widerspruch)

| # | Frage | Vorschlag |
|---|---|---|
| E1 | **Zeitleiste.** Heute eine Stundenliste eines Tages. | Ein Tag, **eine Spalte je Person** (Termin mehrerer Personen in jeder Spalte, ohne Person in der Spalte des Kalender-Besitzers, sonst über alle). Beantwortet „Wer ist wann wo?“ und passt aufs Familienboard. |
| E2 | **Rückgängig nach Löschen.** Die API kann nicht wiederherstellen. | Verzögertes Löschen 5 s wie Aufgaben E1 (gemeinsamer `UndoToast`, bestehender `useDeleteCalendarEvent`). Kein Bestätigungsdialog mehr. |
| E3 | **Serien.** Bearbeiten/Löschen gilt für alle. | So lassen, aber sichtbar sagen: „Gilt für alle Termine der Serie“, Knopf „Serie löschen“, Toast „(Serie) gelöscht“. |
| E4 | **Termin öffnen.** Heute öffnet ein Klick direkt den Dialog. | Erst Vorschau (Popover/Sheet), Bearbeiten von dort. Schneller zum Nachsehen, weniger versehentliche Änderungen. |
| E5 | **Duplizieren.** | Öffnet „Neuer Termin“ mit allen Werten vorbelegt (ohne Serie), nur Frontend. |
| E6 | **Mobile-Ansichten.** | Liste · 3 Tage · Monat. Woche, Tag und Zeitleiste erst ab 600 px; der gespeicherte Standard bleibt erhalten. |
| E7 | **Personen-Filter mit eigenen Kalendern.** | Termine ohne Person zählen zur Besitzerin/zum Besitzer des Kalenders (`ownerMember`). |
