# 14 · Schule „Ranzen“

Vom Product Owner am 14.12.2026 freigegeben. Die Entscheidungen E1–E7 in Abschnitt 12 sind Vorschläge von Claude und gelten, solange der Product Owner nicht widerspricht.

**Verbindliche Bilder:**
- `reference/39-schule-desktop-1920x1080.webp`: hell, als Jonas (Admin), Paul gewählt, Hover auf „Arbeitsheft S. 34“
- `reference/40-schule-desktop-abend-1920x1080.webp`: Abendmodus, als Paul (Kind): kein „Bearbeiten“, Hinweis „Den Stundenplan pflegen die Eltern.“
- `reference/41-schule-mobile-hell-abend-390x844.webp`: links hell als Jonas, rechts Abend als Paul (je 390 × 844 bei 2×)
- `reference/42-schule-tablet-800x1280.webp`: Tablet hochkant: Lina hell · „Test eintragen“ · „Stundenplan bearbeiten“ im Abendmodus
- `reference/43-schule-zustaende.webp`: Stundenplan bearbeiten, Stunden- und Eintrag-Formular (Erwachsene, Kind, Fehler), Zeilen-Varianten, Ranzen-Varianten, Laden/Fehler/Leer, Toasts, Fokus, Rechte, 10 × Mobile
- `reference/44-schule-masse.webp`: **Maßreferenz** (Raster, Stunde und Eintrag, Breakpoints, Tablet/Mobile, Schrift)

**Mockup-Quellen:** `mockups-source/schule.html` (`?theme=dark&as=paul`, `?kid=lina`, `?edit=1`), `schule-tablet.html` (`?state=dialog|edit`), `schule-mobile.html` (`?state=plan|add|test|edit|lesson|empty|done|load|toast`, `&as=paul`, `&kid=ida`, `&theme=dark`), `schule-board.html`, `schule-masse.html`. Gemeinsam genutzt:
- `schule.css` (baut auf `kalender.css`, `aufgaben.css`, `kalender-form.css` auf)
- `schule.js` (Daten)
- `schule-grid.js` (Stundenplan, Zeilen, Ranzen)
- `schule-form.js` (Formulare)

Werte daraus ablesen, den Code nicht kopieren.
**Route:** `/school` · Feature-Ordner `src/features/school/`.

## 0. Was bleibt (nicht anfassen)

- **Daten und API:** `schoolApi.ts`, `useSchool.ts`, `types/school.ts`, die Datenbank, `SchoolService.php` und alle Endpunkte bleiben unverändert. Neu im Frontend ist nur das verzögerte Löschen (E3); es nutzt die bestehenden Hooks.
- **Stundenplan = Wochenmuster:** Eine Stunde hat einen Wochentag (1–7) und Zeiten, aber kein Datum. Sie gilt jede Woche. Das Blättern zwischen Wochen ändert nur die Datumsangaben und die Einträge, nicht den Plan.
- **Wer erscheint:** aktive Kinder (`role === 'CHILD'`), ohne Kinder alle aktiven Mitglieder. Das Kind selbst ist vorgewählt, sonst das erste Kind.
- **Fachfarben:** genau die 6 Server-Werte aus `schoolColors`. Die Anzeige mappt sie auf die Palette (E2). In der DB ändert sich nichts.
- **Abruf:** `useSchoolBoard(from, to)` mit Wochenstart − 14 bis + 48 Tage (Server erlaubt höchstens 62 Tage).
- **Limits (Server prüft):**
  - Stunde: Fach 2–60, Raum ≤ 40, Lehrkraft ≤ 80, Beginn vor Ende, Wochentag 1–7
  - Eintrag: Fach 2–60, Titel 2–140, Notiz ≤ 1000, gültiges Datum
- **Rechte (Server prüft):**
  - Stunden anlegen, ändern und löschen: nur `ADMIN` und `PARENT` („Nur Erwachsene können den Stundenplan verwalten.“)
  - Einträge: Erwachsene für alle; Kinder nur eigene, das gilt für anlegen, ändern, abhaken und löschen („Kinder können nur eigene Schuleinträge verwalten.“)
- **Abhaken** ist ein Umschalter (`POST /school-items/{id}/toggle`). Nochmal tippen öffnet den Eintrag wieder.
- **Erinnerungen:** Offene Einträge erscheinen weiter automatisch in `/reminders` (überfällig = kritisch, heute oder Test = Achtung). Nichts ändern.
- **Texte, die bleiben:**
  - „Schultasche wird gepackt …“
  - „Die Schulübersicht konnte nicht geladen werden.“
  - „Legt zuerst ein aktives Familienmitglied an, um einen Stundenplan zu erstellen.“
  - „Alles erledigt – der Kopf ist frei!“ (im Design zu „Alles erledigt.“ + Zeile aufgeteilt)
  - „Was ist auf?“, „Thema des Tests“
  - alle Fehlertexte

## 1. Ziel und Nutzungsszenario

Die Seite beantwortet in **zwei Sekunden**: *Was ist morgen dran, und was muss in den Ranzen?*

- **Abends (Eltern und Kind, Tablet oder Handy):**
  - Was ist morgen für Stunden?
  - Was muss abgegeben werden, und steht ein Test an?
  - Was ist noch offen oder schon überfällig?
- **Nach der Schule (Kind):** Hausaufgabe eintragen, abhaken, wenn sie fertig ist.
- **Zum Halbjahr (Eltern):** Stundenplan einmal eintragen oder anpassen.

## 2. Informationsarchitektur

```
/school
├─ Kopf: Eyebrow „Schule · KW 50 · Paul · 5 offen“, Titel „Was ist morgen dran?“
│        [Test] [Hausaufgabe]  (für alle Rollen; Kinder tragen für sich ein)
├─ Leiste: Kinder-Chips (Paul 5 · Lina 2 · Ida) · ‹ Diese Woche › + Zeitraum „7. – 11. Dezember 2026“
├─ Stundenplan (Glas): Kopf „Stundenplan · Paul“ + Eltern: [Bearbeiten] / Kind: Hinweis
│        Mo–Fr, Zeitachse, Stunden mit Fachfarbe, HA/Test-Marker
└─ Rechte Spalte: In den Ranzen (ember) · Hausaufgaben & Tests (gruppiert)
```

- **Kinder-Chips:** Name, Avatar und Zahl offener Einträge. Die Auswahl steht in der URL (`?kind=paul`), damit sie beim Wechsel zwischen Seiten erhalten bleibt.
- **Wochenende:** Samstag und Sonntag erscheinen nur, wenn das Kind dort Stunden hat (Server erlaubt 6 und 7). Sonst Mo–Fr.
- **Zeitraum-Titel:** „7. – 11. Dezember 2026“ (Mo–Fr). „Diese Woche“ springt zurück.

## 3. Desktop-Aufbau (≥ 1200)

Referenz `39` / `40`, Maße `44` (M1, M2).

- **Raster:** Sidebar 288 · Abstand 28 · Hauptbereich mit Zeilen 92 (Kopf) / 44 (Leiste) / Rest, Abstand 22. Unten Stundenplan `1fr` + rechte Spalte 560 (1200–1599: 420), Abstand 22.
- **Kopf:** Eyebrow, Titel Instrument Serif 46 „Was ist *morgen* dran?“ („morgen“ in Caveat, Ton-Farbe, Doodle). Rechts „Test“ (Sekundär, 44) und „Hausaufgabe“ (Primär, 44).
- **Leiste:** Kinder-Chips 44 (Avatar 32, Zahl als Pille 26, aktiv: weiß + Ring 2). Rechts ‹ 44 · „Diese Woche“ · › 44 · Zeitraum Instrument Serif 26 + Jahr 13/700.
- **Stundenplan (Glas):**
  - Kopf 44: Symbol 30 + „Stundenplan · Paul“ 15/700; rechts „Bearbeiten“ 40 (Erwachsene) bzw. Schloss + „Den Stundenplan pflegen die Eltern.“ (Kind).
  - Tageskopf 58 wie Kalender (Kürzel, Zahl Instrument Serif 28, rechts „5 Std.“, heute „heute“ + Kreis 40).
  - Stundenspalte 64: Nummer Instrument Serif 22 („1.“) + Beginn 11/700. Nummer = Reihenfolge am Tag mit den meisten Stunden.
  - Zeitachse proportional von erster Stunde − 15 Min. bis letzter + 15 Min. Lücken ≥ 15 Min. als schraffiertes Band „Pause“, ≥ 30 Min. „Mittag“.
  - Heute weiß 38 %. Vergangene Stunden 55 %. Nach Schulschluss keine Jetzt-Linie; während der Schulzeit Jetzt-Linie wie Kalender.
- **Stunde im Raster:** siehe Abschnitt 6 und `44` M2.
- **Rechte Spalte:**
  - **In den Ranzen** (ember): Eyebrow „In den Ranzen · morgen“ (Freitag/Samstag: „nächster Schultag“), Titel Instrument Serif 34 „Donnerstag, 10. Dez“, Zeile Zeit + Anzahl Stunden.
    - Fächer als Chips 34 mit Farbquadrat, jedes Fach einmal.
    - Fristen als Zeilen 44: „Abgeben: Mathe · Arbeitsheft S. 34, Nr. 1–4“, Test hervorgehoben („Test: Sachunterricht“). Bei zwei Fristen nebeneinander.
    - Klick auf eine Frist öffnet den Eintrag.
  - **Hausaufgaben & Tests** (Glas): Kopf mit Zahl „5 offen“. Gruppen „Überfällig“ · „Heute“ · „Morgen · Donnerstag“ · „Diese Woche“ · „Später“ (Kopf 13/800 Versalien + Anzahl).
    - Darunter die Zeile „Erledigt · 2 in den letzten 7 Tagen ›“; sie klappt die erledigten Einträge auf.
    - Die Liste scrollt in der Karte, unten ausgeblendet (Maske 56).

## 4. Tablet- und Mobile-Aufbau

**Tablet 600–1199 (Referenz `42`, hochkant 800 × 1280):**
- **Rahmen:** eine Spalte, Rand 28, Titel 40, Kopf rechts „Test“ 52 + „Hausaufgabe“ 52.
- **Kinder und Woche:** Kinder-Chips 52 (Avatar 38) + ‹ Diese Woche › 52. Darunter Zeitraum 26 und rechts „Stundenplan bearbeiten“ 48 (nur Erwachsene).
- **Stundenplan:** 600 hoch, Stundenspalte 52, Stunde nur Fach + Raum.
- **Unten:** „In den Ranzen“ 330 und „Hausaufgaben & Tests“ (340 hoch, scrollt) nebeneinander. Navigation unten 80.
- **Formulare:** Dialog 640.

**Mobile < 600 (Referenz `41`, Board `43` F):**
- **Kopf:** Status 50 → Eyebrow „Schule · Paul · 5 offen“, Titel 30 „Was ist *morgen* dran?“ → Kinder-Chips 40 (wischbar) → Segment 40 **Überblick · Stundenplan**.
- **Überblick:**
  - „In den Ranzen“ (Padding 16, Titel 26, Fächer 30, Fristen 40)
  - darunter „Hausaufgaben & Tests“ mit denselben Gruppen; Zeilen 60, Bearbeiten durch Antippen der Zeile
- **Stundenplan:**
  - Wochenstreifen 5 × 66 (Kürzel, Zahl, bis 3 Farbpunkte), morgen vorgewählt
  - darunter die Stunden des Tages als Liste: Zeit 50 + Karte min. 58 mit Fach 15/800, Raum · Lehrkraft und HA/Test-Marker; Pausen als Zwischenzeile
  - Erwachsene: Stift je Stunde und „+ Stunde am Donnerstag“; Kind: Hinweis mit Schloss
- **Neu:** nur über das globale Plus (`QuickCreateSheet` → „Hausaufgabe“ / „Test“), kein zweites Plus. Tab-Leiste unverändert.
- **Sheets:** Radius 30 oben, Griff 40 × 5, Felder 48, Chips 38, Art 46, Knöpfe 50. Notiz als Zeile 50, die ein Unter-Sheet öffnet. Toast 112 über der Unterkante.

## 5. Abend- und Nachtmodus

- **Abend (`semantic.dark`):** Glas und Hintergrund wie `04`/`06`.
  - Stunde: Fachfarbe 18 % auf `surfaceSolid`, Linie in `night`, Schrift `text.primary`.
  - Heute-Kreis `night` sage mit dunkler Zahl.
  - HA-Marker `night` sage auf 12 %, Test-Marker `night` clay gefüllt mit dunkler Schrift, überfällig rot dunkel.
  - Eintragszeile weiß 5 %, überfällig rot 14 %.
  - „In den Ranzen“ bleibt ember.
- **Nacht (`semantic.night`, Tablet):** wie Abend, **kein Blur**, keine Hover-Schatten, Schraffur halb so stark.
- Kontraste ≥ 4,5 : 1 für Text (auch Fach auf getönter Stunde), ≥ 3 : 1 für Kästchen, Marker und Knöpfe (`tools/contrast-check.mjs`).

## 6. Komponentenliste (je < 200 Zeilen, lesbar formatiert)

| Komponente | Ebene | Aufgabe | Ersetzt |
|---|---|---|---|
| `useSchoolSelection` | hook | Kind (URL), Woche, abgeleitete Listen (offen, Gruppen, nächster Schultag) | Logik in `SchoolPage` |
| `subjectAccent(color)` | util | Server-Farbe → Palette (E2), Fach → Farbe aus dem Stundenplan für Einträge | – |
| `SchoolHeader` | molecule | Eyebrow, Titel, „Test“, „Hausaufgabe“ | `PageHeader` hier |
| `StudentChips` | molecule | Kinder mit Zahl, `radiogroup`, wischbar | Teil von `SchoolToolbar` |
| `WeekNav` | molecule | ‹ Diese Woche › + Zeitraum | Teil von `SchoolToolbar` |
| `TimetableGrid` | organism | Wochenraster Mo–Fr (Sa/So bei Bedarf), Zeitachse, Pausen, Bearbeiten-Modus | `TimetableDayCard` |
| `LessonBlock` | atom | Stunde: Varianten `regular`, `past`, `editing`, `selected`, `compact` (Tablet), HA/Test-Marker | `LessonCard` |
| `DayLessonList` | organism | Mobile: Wochenstreifen + Stunden des Tages als Liste | – |
| `SchoolBagCard` | molecule | „In den Ranzen“ für den nächsten Schultag | – |
| `SchoolItemList` | organism | Gruppen, „Erledigt“ aufklappbar | Liste in `SchoolPage` |
| `SchoolItemRow` | molecule | Zeile mit Kästchen, Art, Fach, Frist; Varianten `open`, `test`, `overdue`, `done`, `pending`, `readOnly` | `SchoolItemCard` |
| `ItemTag` | atom | „Hausaufgabe“/„HA“, „Test“, überfällig | Chips mit Emoji |
| `SchoolItemForm` | organism | Inhalt; Hüllen Dialog 640 und Sheet | `SchoolItemDialog` |
| `LessonForm` | organism | Inhalt; Hüllen Dialog 640 und Sheet | `SchoolLessonDialog` |
| `UndoToast` | molecule | **gemeinsam** mit Pinnwand, Einkauf, Aufgaben, Kalender | Bestätigungsdialog |

`SchoolPage` wird zur reinen Zusammensetzung (< 200 Zeilen). Farben nur über Tokens, keine Hex-Werte in Komponenten (die 6 Server-Werte stehen nur in `schoolOptions.ts` und im Mapping).

### Stunde im Raster (`LessonBlock`, Maße `44` M2)

Radius 14 · Padding 8/10/8/14 · Linie links 5 in Fachfarbe · Fläche Fach-Soft 80 % auf Weiß · Rand 1 weiß 85 % · Abstand zur Spalte 5, oben/unten 2.

- **Inhalt:** Fach 15/800 eine Zeile mit …; Zeit · Raum 12/600 tabellarisch; Lehrkraft 12/600 (ab 1600, sonst ausgeblendet).
- **Marker:** HA/Test 22 unten rechts, wenn ein **offener** Eintrag mit gleichem Fach (ohne Groß/Klein) an diesem Datum fällig ist, nur an der ersten Stunde des Fachs am Tag.
- **Zustände:**
  - vergangen 55 %
  - gewählt Ring 2 `focus.ring`
  - Bearbeiten-Modus: Rand gestrichelt, Stift 30 unten rechts, „+ Stunde“ (gestrichelt) nach der letzten Stunde jedes Tages

### Eintragszeile (`SchoolItemRow`)

Min. 64 · Radius 18 · Kästchen 28 (Radius 9) in Kinderfarbe, abgehakt gefüllt mit Haken.

- **Inhalt:** Titel 15,5/700 (bricht um); Notiz 13/600 eine Zeile (nur Desktop-Liste ohne Kompaktmodus).
- **Meta:** Art-Marker · Fach mit Farbquadrat 9 in Fachfarbe 12,5/800 · Frist 12,5/700.
  - Texte: „bis morgen“, „am Di 15.12.“ (Test), „überfällig · seit Di 8.12.“
  - „heute“ und „morgen“ in clay, überfällig in rot
- **Test:** Linie links 4 clay.
- **Überfällig:** Fläche rot 50 %, Rand rot 30 %.
- **Erledigt:** 30 % Fläche, Titel durchgestrichen.
- **Hover/Fokus:** Bearbeiten + Löschen 40 rechts.
- **Kind bei Geschwistern:** Kästchen gestrichelt, Schloss statt Knöpfe.

### Formulare

**Eintrag (Dialog 640 / Sheet)**

- **Kopf:** Eyebrow („Neu · für Paul“ bzw. „Eingetragen von Miriam · Mo 7. Dez“), Titel Instrument Serif 30 („Hausaufgabe eintragen“ / „Test eintragen“ / „Eintrag bearbeiten“).
- **Felder:**
  1. **Art:** zwei Kacheln 52 „Hausaufgabe“ · „Test / Arbeit“. Die Knöpfe im Kopf belegen sie vor.
  2. **Für wen?** Kinder-Chips. Kind: nur es selbst + „· nur eigene Einträge“.
  3. **Fach:** Chips aus den Fächern des Stundenplans des gewählten Kindes (Farbquadrat) + „Anderes …“ (öffnet ein Textfeld, 2–60).
  4. **Was ist auf? / Thema des Tests** (Zähler /140).
  5. **Bis wann? / Wann ist der Test?** Chips „Morgen · Do“, „Nächste Mathe-Stunde · Fr 11.“ (E4), „Datum …“. Vorbelegt: Hausaufgabe = nächste Stunde des Fachs, Test = morgen.
  6. **Notiz** optional (/1000).
- **Fuß:** „Löschen“ (bearbeiten), „Abbrechen“, „Eintragen“/„Speichern“. Server-Fehler stehen oben im Dialog (Fehlerstil); die Eingaben bleiben.

**Stunde (Dialog 640 / Sheet, nur Erwachsene)**

- **Kopf:** Eyebrow „Stundenplan · Paul“, Titel „Stunde eintragen“ / „Stunde bearbeiten“.
- **Felder:**
  1. **Fach** (/60) + Vorschläge der vorhandenen Fächer
  2. **Wochentag** Mo–Fr (Sa/So hinter „…“)
  3. **Stunde** 1.–8. als Chips; sie übernehmen Beginn/Ende aus vorhandenen Stunden derselben Nummer
  4. **Beginn · Ende**
  5. **Raum** (/40) · **Lehrkraft** (/80)
  6. **Fachfarbe:** 6 Kacheln 44, die gewählte mit Haken und Ring. Ein Fach, das es schon gibt, übernimmt seine Farbe.
- **Fuß:** „Stunde löschen“ (bearbeiten), „Abbrechen“, „Stunde eintragen“/„Speichern“.

## 7. Zustände, Rechte und Interaktionen

### Zustände

| Zustand | So sieht es aus |
|---|---|
| Laden | Kopf und Leiste sofort; Stundenplan und Ranzen als Glas-Grau-Blöcke, Zeilen als Skelett. Kein zentraler Spinner |
| Fehler beim Laden | Hinweis-Leiste „Die Schulübersicht konnte nicht geladen werden.“ + [Nochmal] |
| Keine Mitglieder | Leer-Kachel 👪 „Wer geht zur Schule?“ + bestehender Text + [Zur Familie] |
| Kind ohne Stundenplan | Leer-Kachel 🎒 „Noch kein Stundenplan.“ Eltern: „Tragt die Stunden einmal ein, dann gilt der Plan jede Woche.“ + [Stundenplan anlegen]; Kind: „Das machen die Eltern.“ Ranzen-Karte: „Noch kein Stundenplan“ |
| Alles erledigt | Gestrichelte Kachel 🎒 „Alles erledigt.“ „Der Kopf ist frei – keine offenen Hausaufgaben oder Tests.“ |
| Nächster Schultag | Fr nach der Schule, Sa, So: Ranzen zeigt Montag („nächster Schultag“) |
| Lange Texte | Titel bricht in der Zeile um; im Ranzen eine Zeile mit … |
| Speichern läuft | „Wird gespeichert …“, doppeltes Absenden gesperrt |
| Gespeichert | Toast „Hausaufgabe für Paul eingetragen · bis Fr 11.12.“ |
| Abhaken | Zeile sofort abgehakt (durchgestrichen), Toast 5 s „Erledigt: „Arbeitsheft S. 34““ + Rückgängig; danach wandert sie zu „Erledigt“. Rückgängig = erneut umschalten |
| Löschen | Eintrag oder Stunde sofort ausgeblendet, Toast 5 s + Rückgängig, DELETE erst danach (E3) |
| Fehler einer Aktion | Toast im Fehlerstil mit Server-Text, Zustand springt zurück |

### Rechte in der Oberfläche

| Aktion | Admin | Elternteil | Kind |
|---|---|---|---|
| Stundenplan und Einträge aller Kinder ansehen | ja | ja | ja |
| Stundenplan bearbeiten (Stunden anlegen, ändern, löschen) | ja | ja | nein: kein „Bearbeiten“, Hinweis mit Schloss |
| Eintrag anlegen, ändern, löschen | alle Kinder | alle Kinder | nur eigene („Für wen?“ fest) |
| Abhaken / wieder öffnen | alle | alle | nur eigene |
| Einträge der Geschwister | ja | ja | nur lesen: Kästchen gestrichelt, Schloss |

Nicht erlaubte Aktionen werden **ausgeblendet**, nicht ausgegraut. Antwortet der Server trotzdem 403, kommt der Fehler-Toast.

### Interaktionen

- **Stunde** antippen (Erwachsene im Bearbeiten-Modus): Formular. Außerhalb des Modus: kurze Vorschau ist nicht nötig, der Klick wählt nur aus (Ring) und filtert die Liste nicht.
- **HA/Test-Marker** an einer Stunde: öffnet den Eintrag.
- **Zeile** antippen: Bearbeiten (wenn erlaubt). Das Kästchen hakt ab.
- **Tastatur:** Pfeiltasten wechseln Wochen (in der Leiste), `H` = Hausaufgabe, `T` = Test, Enter öffnet, Esc schließt, Leertaste hakt die fokussierte Zeile ab.
- **Touch:** alle Ziele ≥ 44 × 44 (Tablet 52). Wischen auf Wochenstreifen bzw. Stundenplan blättert die Woche.

## 8. Responsive Breakpoints

| Breite | Aufbau | Stundenplan | Formular |
|---|---|---|---|
| ≥ 1600 | Stundenplan + rechte Spalte 560 | Woche, Zeit + Raum + Lehrkraft | Dialog 640 |
| 1200–1599 | Stundenplan + rechte Spalte 420 | Woche, Lehrkraft ausgeblendet | Dialog 640 |
| 900–1199 | 1 Spalte: Stundenplan, darunter Ranzen + Liste nebeneinander | Woche, nur Raum | Dialog 640 |
| 600–899 | Tablet hochkant (Referenz `42`) | Woche, nur Raum, Stundenspalte 52 | Dialog 640 |
| < 600 | Mobile, Segment Überblick / Stundenplan | Tag als Liste, Wochenstreifen | Bottom-Sheet |

Breakpoints aus `tokens.breakpoint` (`sm 600`, `md 900`, `lg 1200`, plus 1600 wie die anderen Seiten).

## 9. Design-Tokens

Es kommen **keine neuen Tokens** dazu.

| Zweck | Token |
|---|---|
| Fachfarbe | `member.palette[]`: `#D6855F` → clay, `#4F8A62` → sage, `#5B7DB1` → dove, `#9B6BB1` → plum, `#CB8B33` → butter, `#C85C5C` → rose · `.base` (Linie, Quadrat) · `.soft` (Fläche) · `.text` (Fach in Zeilen) · `.night` (Abend) |
| Kind | `resolveMemberColor()` (Chips, Kästchen) |
| Flächen | `background.surface` (Glas), `background.surfaceSolid` (Dialog, Sheet), `background.scrim` |
| Heute, aktiv | `action.primary` (Kreis, Ring 2 an Chips und Kacheln) |
| In den Ranzen | `ember`-Fläche wie Dashboard |
| Test | `accent.clay` (Linie, Marker) |
| Überfällig | `status.error`, `status.errorSoft` |
| Pause | Schraffur `text.tertiary` 4,5 % |
| Fokus | `focus.ring` 2 px, Abstand 3 |
| Maße | `radius.card` 26, `radius.md` 18, `radius.control` 12, `size.touchTarget` 44 |

## 10. Accessibility

- **Struktur:** `h1` Seitentitel. Stundenplan als `table` mit Spaltenköpfen (Tag) und Zeilenköpfen (Stunde).
  - Jede Stunde als Zelle mit Text „Donnerstag, 4. Stunde, Sachunterricht, 10:45 bis 11:30, Raum 12, Frau Albers, Test morgen“.
  - Im Bearbeiten-Modus ist die Stunde ein `button`.
- **Kinder-Chips:** `radiogroup`. Wochenstreifen (Mobile): `tablist`.
- **Einträge:** Liste mit Gruppenköpfen (`h3`). Kästchen = `checkbox` mit Label „Arbeitsheft S. 34, Hausaufgabe Mathe, bis morgen“.
- **In den Ranzen:** `section` mit Überschrift. Fristen als Links zum Eintrag.
- **Formular:** echte Labels. Art, Fach, Frist, Wochentag, Stunde und Fachfarbe als `radiogroup` (Fachfarbe mit Namen „Salbei“ usw.). Zähler per `aria-describedby`, Fehler `role="alert"`.
- **Farbe ist nie allein Träger:** Fach steht immer als Text, Test/HA als Text-Marker, überfällig als Wort.
- **Größen:** UI-Text min. 12 px (Desktop) bzw. 13 px (Mobile). Touch 44 × 44 (Tablet 52). Caveat nur im Titel-Doodle.
- **Bewegung:** Abhaken 160 ms, Sheet 220 ms, Wochenwechsel 200 ms Gleiten. Bei `prefers-reduced-motion` ohne Animation.

## 11. Abnahme-Checkliste

- [ ] **Referenzen:** Desktop 1920 × 1080 neben `39` (hell, Admin) und `40` (Abend, Kind); Tablet 800 × 1280 neben `42`; Mobile neben `41` (hell + Abend).
- [ ] **Demo-Daten wie im Mockup:**
  - Paul (Grundschule, 5–6 Stunden), Lina (bis 15:35 an Di/Do), Ida ohne Stundenplan
  - Einträge Paul: 1 überfällig, 2 morgen (davon 1 Test), 1 diese Woche, 1 später, 2 erledigt
- [ ] Desktop, Tablet und Mobile haben je ihr eigenes Layout laut Abschnitt 3, 4 und 8.
- [ ] Stundenplan proportional, Pausen sichtbar, HA/Test-Marker an der richtigen Stunde, Wochenblättern ändert nur Datum und Einträge.
- [ ] „In den Ranzen“ zeigt den nächsten Schultag (Fr/Sa/So → Montag).
- [ ] Liste gruppiert, „Erledigt“ aufklappbar, Abhaken mit 5 s Rückgängig.
- [ ] Bearbeiten-Modus mit Stift und „+ Stunde“; Stunden-Formular mit Stunde 1.–8. und Fachfarbe.
- [ ] Eintrag-Formular mit Fach aus dem Stundenplan und „nächste Stunde“.
- [ ] Löschen mit 5 s Rückgängig, DELETE erst danach (auch beim Verlassen der Seite sofort senden).
- [ ] **Rechte:**
  - als Kind kein Stundenplan-Bearbeiten
  - nur eigene Einträge, Geschwister nur lesen
- [ ] Laden, Fehler, keine Mitglieder, kein Stundenplan, alles erledigt geprüft.
- [ ] Tastatur und Screenreader laut Abschnitt 10, sichtbarer Fokus überall (`43` E2).
- [ ] Abend und Nacht laut Abschnitt 5; `contrast-check` grün.
- [ ] Farben nur über Tokens/Mapping; `no-raw-colors.mjs` grün; alle Dateien < 200 Zeilen.
- [ ] Keine neuen Dependencies, keine API-, Typ- oder PHP-Änderung.
- [ ] `npm run build` grün.

## 12. Entscheidungen (Vorschläge, gelten ohne Widerspruch)

| # | Frage | Vorschlag |
|---|---|---|
| E1 | **Startpunkt der Seite.** Heute stehen Stundenplan und Liste gleichwertig untereinander. | Titel „Was ist morgen dran?“ und die Karte **„In den Ranzen“**: Fächer des nächsten Schultags + was dann fällig ist. Nur Frontend-Ableitung aus Stundenplan und Einträgen. |
| E2 | **Fachfarben.** Server erlaubt 6 feste Hex-Werte. | Anzeige über die Palette (clay, sage, dove, plum, butter, rose) inkl. Abendwerten. DB und Validierung bleiben. |
| E3 | **Löschen.** Heute Bestätigungsdialog. | Verzögertes Löschen 5 s wie Aufgaben/Kalender (gemeinsamer `UndoToast`), gilt für Stunden und Einträge. |
| E4 | **Frist-Schnellwahl.** | Chips „Morgen“ und „Nächste ‹Fach›-Stunde“ aus dem Stundenplan, daneben „Datum …“. |
| E5 | **Stundenplan bearbeiten.** Heute hat jeder Tag ein „+“. | Eigener Bearbeiten-Modus (Erwachsene): Stift je Stunde, „+ Stunde“ nach der letzten Stunde. Im Normalfall ruhiger Plan ohne Knöpfe. |
| E6 | **Kinder und Geschwister.** | Kinder sehen alle Kinder (wie heute), Einträge der Geschwister nur lesend mit Schloss. |
| E7 | **Mobile.** | Zwei Ansichten: Überblick (Ranzen + Liste) und Stundenplan (Tag als Liste). Neu nur über das globale Plus. |
