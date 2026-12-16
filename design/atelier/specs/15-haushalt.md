# 15 · Haushalt „Unser Zuhause“

Vom Product Owner am 15.12.2026 freigegeben, ausdrücklich auch E1–E3 in Abschnitt 12. E4–E8 sind Detail-Vorschläge von Claude und gelten, solange der Product Owner nicht widerspricht.

**Verbindliche Bilder:**
- `reference/52-haushalt-desktop-1920x1080.webp`: hell, als Jonas (Admin), Hover auf „Wäsche zusammenlegen“
- `reference/53-haushalt-desktop-abend-1920x1080.webp`: Abendmodus, als Paul (Kind): nur eigenes Kästchen, sonst Schloss
- `reference/54-haushalt-mobile-hell-abend-390x844.webp`: links hell als Jonas, rechts Abend als Paul (je 390 × 844 bei 2×)
- `reference/55-haushalt-tablet-800x1280.webp`: Tablet hochkant, links hell als Jonas, rechts Abend als Paul
- `reference/56-haushalt-zustaende.webp`: Formular neu und bearbeiten, Bereich gewählt, alles geschafft, leer, Rückgängig; Mobile: Formular, Detail, Rückgängig, alles geschafft, leer (Kind), Laden, Fehler
- `reference/57-haushalt-masse.webp`: **Maßreferenz** (Raster, Haus, Zeile, Tablet/Mobile)

**Mockup-Quellen:** `mockups-source/haushalt.html` (`?theme=dark&as=paul`, `?raum=LAUNDRY`, `?state=form|edit|toast|done|empty`), `haushalt-tablet.html` (`?theme=dark&as=paul`), `haushalt-mobile.html` (`?state=form|detail|toast|done|empty|load|error`, `&as=paul`, `&theme=dark`), `haushalt-masse.html`. Gemeinsam genutzt:
- `haushalt.css` (baut auf `kalender.css`, `aufgaben.css`, `kalender-form.css` auf)
- `haushalt.js` (Daten, Haus, Listen, Formular)

Werte daraus ablesen, den Code nicht kopieren. Ausnahme: Die sechs Zimmer-Zeichnungen (`ART` in `haushalt.js`) und das Dach werden als SVG übernommen, ihre Farben laufen über Tokens (E7).
**Route:** `/household` · Feature-Ordner `src/features/household/`.

## 0. Was bleibt (nicht anfassen)

- **Daten und API:** `householdApi.ts`, `useHousehold.ts`, `types/household.ts`, die Datenbank, `HouseholdChoreService.php` und alle Endpunkte bleiben unverändert. Neu im Frontend ist nur das verzögerte Senden (E2).
- **Board:** `{ chores, completions }`. Die API liefert nur die **12 letzten** Erledigungen. Deshalb gibt es keine Zahl „diese Woche geschafft“.
- **Eine Aufgabe hat genau eine zuständige Person.** „Alle“ oder „niemand“ gibt es nicht.
- **Bereiche:** `LAUNDRY` Wäsche · `PETS` Tiere · `CLEANING` Putzen · `PLANTS` Pflanzen · `TRASH` Müll · `OTHER` Sonstiges.
- **Wiederholung:** Einmalig, Täglich, Wöchentlich, Alle zwei Wochen, Monatlich.
- **Nächster Termin (Server rechnet):** ab Fälligkeit, bei Überfälligem ab heute. Monatlich wird auf den letzten Tag des Monats gekürzt. Einmalige Aufgaben werden nach dem Erledigen inaktiv und verschwinden.
- **Limits (Server prüft):** Titel 2–120, Hinweis ≤ 600, gültiges Datum, aktive Person.
- **Rechte (Server prüft):**
  - Anlegen, ändern, löschen: nur `ADMIN` und `PARENT` („Nur Erwachsene können den Haushaltsplan verwalten.“)
  - Erledigen: Erwachsene alles, Kinder nur eigene („Kinder können nur ihre eigenen Haushaltsaufgaben erledigen.“)
- **Andere Stellen:** `HouseholdSummaryCard` auf der Übersicht bleibt wie in `02 §6`.
- Alle Fehlertexte des Servers bleiben.

## 1. Ziel und Nutzungsszenario

Die Seite beantwortet in **zwei Sekunden**: *Wo im Haus ist heute etwas zu tun, und wer ist dran?*

- **Im Alltag (alle):** aufs Haus schauen, leuchtendes Zimmer sehen, Aufgabe abhaken.
- **Kind:** eigene Aufgabe finden, erledigen, abhaken.
- **Eltern:** Aufgaben einmal planen, fair verteilen, später anpassen.

## 2. Informationsarchitektur

```
/household
├─ Kopf: Eyebrow „Haushalt · Mittwoch, 9. Dezember · 5 heute dran“
│        Titel „Was braucht unser Zuhause?“   [Aufgabe planen] (nur Erwachsene)
├─ Leiste: Alle 5 · Jonas (ich) 1 · Miriam 1 · Paul 1 · Lina 1 · Ida 1
├─ Haus: Dach mit Ring „2/6 Bereiche fertig“ · 6 Zimmer = 6 Bereiche (filtern die Liste)
├─ Liste (Glas): Heute dran · Nächste 7 Tage · Später geplant (zugeklappt)
└─ Rechts (nur Desktop): Wer macht wie viel? · Gerade geschafft
```

- **Heute dran:** `nextDueDate` ≤ heute, Überfälliges zuerst. **Nächste 7 Tage:** morgen bis heute + 7. **Später geplant:** danach, „n“ + Pfeil, klappt auf.
- **Filter:** Person und Zimmer stehen in der URL (`?person=`, `?bereich=`) und lassen sich kombinieren (E4).
- **Zahl an der Person** = heute dran inkl. überfällig. **Zahl in der Navigation** = eigene heute fällige Aufgaben; bei 0 keine Pille.

## 3. Desktop-Aufbau (≥ 1200)

Referenz `52` / `53`, Maße `57`.

- **Raster:** Sidebar 288 · Abstand 28 · Zeilen 92 (Kopf) / 44 (Leiste) / Rest, Abstand 22. Darunter drei Spalten: Haus 488 · Liste `1fr` · rechts 340, Abstand 24.
- **Kopf:** Titel Instrument Serif 46 „Was braucht unser *Zuhause?*“ („Zuhause?“ in Caveat, Ton-Farbe, Doodle). Rechts „Aufgabe planen“ (Primär, 44), nur Erwachsene.
- **Leiste:** Personen-Chips 44 rechtsbündig (Avatar 32, Zahl als Pille 26, aktiv: weiß + Ring 2), wie Aufgaben.
- **Haus (Höhe = Rest, 844):**
  - Dach 150 hoch, 2 px Überstand je Seite, Ton-Verlauf mit Ziegelmuster, Schornstein rechts. Darin Ring 64 mit „2/6“ und „Bereiche fertig“ 13/800 weiß.
  - Wand 456 breit, Padding 10, Zimmer 2 × 3, Abstand 8. Reihenfolge: Wäsche, Tiere, Putzen, Pflanzen, Müll, Sonstiges.
  - Rasen 12 hoch, 6 px Überstand.
- **Liste (Glas, Padding 18):** Abschnittsköpfe 13/800 Versalien + Anzahl. „Später geplant“ sitzt unten in der Karte. Wird die Liste länger als die Karte, scrollt sie in der Karte.
- **Rechts:**
  - **Wer macht wie viel?** Je aktivem Mitglied Avatar 32, Name, „n Aufgaben“ und Balken 7 (100 % = höchste Anzahl). Gezählt werden alle aktiven Aufgaben. Kind: eigene Zeile hinterlegt. Keine Rangfolge, Reihenfolge wie in der Familie.
  - **Gerade geschafft:** die letzten 5 aus `completions`: Titel, Person, Zeit („heute 11:20“, „gestern 18:05“, „Mo 20:15“, älter: „2. Dez“).

## 4. Tablet- und Mobile-Aufbau

**Tablet 600–1199 (Referenz `55`, hochkant 800 × 1280):**
- Eine Spalte, Rand 28. Titel 40, „Aufgabe planen“ 52, Personen-Chips 52 (Avatar 34, Abstand 6). Passen sie nicht, wird gewischt.
- Haus volle Breite: Dach 96 (Ring 52 und Text nebeneinander), Zimmer 3 × 2, je 156 hoch.
- Darunter „Heute dran“ (Knöpfe 44 immer sichtbar, kein Hover) und „Nächste 7 Tage“ zweispaltig, dann „Später geplant“, „Wer macht wie viel?“ und „Gerade geschafft“ (scrollt).

**Mobile < 600 (Referenz `54`, `56`):**
- Status 50 → Eyebrow „Haushalt · Mi 9. Dez · 5 dran“, Titel 29 → Personen-Chips 40 (wischbar).
- Haus: Dach 62 (Ring 34), Zimmer 3 × 2, je 100 hoch, Name 13/800, Status darunter 11,5/800.
- Liste ohne Glaskarte: Zeilen min. 60, Titel, überfällig + Wiederholung, Avatar rechts ohne Namen. Danach „Nächste 7 Tage“, „Später geplant“, „Gerade geschafft“. „Wer macht wie viel?“ entfällt.
- Zeile antippen öffnet das **Detail-Sheet** (Person, Fälligkeit, Wiederholung, Hinweis; Erwachsene: Stift 50, Löschen 50, „Erledigt“).
- **Neu:** nur über das globale Plus (`QuickCreateSheet` → „Haushaltsaufgabe“, nur Erwachsene). Kein zweites Plus.

## 5. Abend- und Nachtmodus

- **Abend (`semantic.dark`):**
  - Zimmer mit Aufgaben: warmes Licht (Ton-Gold-Verlauf) mit Schein. Zimmer ohne Aufgaben: dunkel, Zeichnung 42 %.
  - Dach gedämpfter Ton, Ring in `night` sage auf `surfaceSolid`.
  - Zeile weiß 5 %, überfällig clay 12 % mit Rand 28 %.
- **Nacht (`semantic.night`, Tablet):** wie Abend, **kein Blur**, kein Schein um Zimmer, kein Schatten am Haus.
- Kontraste ≥ 4,5 : 1 für Text (auch Name und Status im leuchtenden Zimmer), ≥ 3 : 1 für Kästchen und Knöpfe (`tools/contrast-check.mjs`).

## 6. Komponentenliste (je < 200 Zeilen, lesbar formatiert)

| Komponente | Ebene | Aufgabe | Ersetzt |
|---|---|---|---|
| `useHouseholdView` | hook | Filter (URL), abgeleitete Listen, Zimmer-Status, Anzahl je Person | Logik in `HouseholdPage` |
| `nextDueAfter(chore, today)` | util | Vorschau „Wieder dran: …“, gleiche Regel wie der Server (Abschnitt 0), mit Unit-Test | – |
| `HouseholdHeader` | molecule | Eyebrow, Titel, „Aufgabe planen“ | `PageHeader` hier |
| `HouseView` | organism | Dach, Ring, 6 Zimmer, Rasen | `HouseholdStats` |
| `RoomTile` | molecule | Zimmer: `due`, `overdue`, `ok`, `empty`, `selected` | – |
| `RoomArt` | atom | sechs SVG-Zeichnungen (E7), je Bereich eine Datei | – |
| `ChoreList` | organism | Abschnitte, Filter-Chip, „Später geplant“ | Abschnitte in `HouseholdPage` |
| `ChoreRow` | molecule | Zeile; nutzt die Bausteine der Aufgabenzeile (`TaskRow`, Spec 12) | `HouseholdChoreCard` |
| `UpcomingRow` | molecule | Datumskachel 42, Titel, Bereich · Wiederholung, Avatar | – |
| `WorkShareCard` | molecule | „Wer macht wie viel?“ | – |
| `RecentDoneCard` | molecule | „Gerade geschafft“ | `HouseholdCompletionList` |
| `ChoreForm` | organism | Inhalt; Hüllen Dialog 640 und Sheet | `HouseholdChoreDialog` |
| `ChoreDetail` | organism | Inhalt; Hüllen Dialog 440 und Sheet | – |
| `UndoToast`, `useDeferredComplete` | gemeinsam | Abhaken und Löschen mit 5 s Rückgängig | Bestätigungsdialog |

`HouseholdPage` wird zur reinen Zusammensetzung (< 200 Zeilen).

### Zimmer (`RoomTile`)

Desktop 214 × 216 (Höhe füllt), Radius 14, Boden 12.

| Status | Bedingung | Text | Aussehen |
|---|---|---|---|
| `overdue` | mind. eine überfällig | bei genau einer fälligen: „Seit gestern“ bzw. „Seit 5. Dez“; bei mehreren: „3 dran“ | Licht an, Schild in Ton gefüllt, weiße Schrift (abends dunkle Schrift) |
| `due` | heute fällig, nichts überfällig | „Heute dran“ / „2 heute“ | Licht an, Schild hell mit Punkt |
| `ok` | nur spätere Aufgaben | nächster Termin: ≤ 7 Tage „Fr wieder“, sonst „18. Dez“ | Licht aus, Haken |
| `empty` | keine aktive Aufgabe | „Nichts geplant“ | Licht aus, ohne Haken |

- **Ring im Dach:** Zimmer ohne fällige Aufgabe von 6. Bei 6 „Alles frisch!“. Ohne jede Aufgabe 0 und „Noch nichts geplant“.
- **Gewählt:** Ring 3 `action.primary`. Nochmal tippen hebt die Auswahl auf.

### Zeile (`ChoreRow`)

Min. 64 (Desktop ohne Hinweis 69) · Radius 18 · Kästchen 28 in einer Trefferfläche von 44 · Abstand 6.

- **Inhalt:** Titel 15,5/700 (bricht um), Hinweis 13/600 eine Zeile (nur Desktop), Chips 24: überfällig „Seit gestern“ / „Seit 5. Dez“, Bereich mit Symbol, Wiederholung.
- **Rechts:** Avatar + Name. Hover/Fokus (Erwachsene): Bearbeiten und Löschen 40.
- **Überfällig:** Fläche clay-soft 75 %, Rand clay 35 %.
- **Gerade abgehakt:** gefülltes Kästchen in Personenfarbe, Titel durchgestrichen, 30 % Fläche.
- **Kind, fremde Aufgabe:** Schloss statt Kästchen.

### Formular (Dialog 640 / Sheet)

- **Kopf:** „Neue Haushaltsaufgabe“ (Eyebrow „Sehen alle in der Familie“) bzw. „Aufgabe bearbeiten“ (Eyebrow „Zuletzt erledigt am 1. Dezember“, ohne Erledigung „Noch nie erledigt“).
- **Felder:**
  1. **Was ist zu tun?** (Zähler /120)
  2. **Bereich:** 6 Kacheln 72 mit Symbol (Mobile 3 × 2, je 60). Ein gewähltes Zimmer ist vorbelegt, sonst Putzen.
  3. **Wer ist dran?** Chips der aktiven Mitglieder, vorbelegt: man selbst.
  4. **Wie oft?** 5 Chips, vorbelegt: Wöchentlich.
  5. **Das nächste Mal:** „Heute“, „Morgen“, „Datum …“. Das gewählte Datum steht als eigener Chip da. Vorbelegt: Heute.
  6. Hinweisleiste „Danach wieder am …“ (nur neu, nicht bei Einmalig).
  7. **Hinweis** optional (/600). Im Mobile-Sheet erreichbar durch Scrollen.
- **Fuß:** „Löschen“ (bearbeiten), „Abbrechen“, „Hinzufügen“/„Speichern“. Server-Fehler stehen oben im Dialog, die Eingaben bleiben.

## 7. Zustände, Rechte und Interaktionen

### Zustände

| Zustand | So sieht es aus |
|---|---|
| Laden | Kopf und Chips sofort (ohne Zahlen); Haus und Zeilen als Skelett. Kein zentraler Spinner |
| Fehler beim Laden | Kachel 🔌 „Das hat nicht geklappt.“ „Der Haushaltsplan konnte nicht geladen werden.“ + [Nochmal versuchen] |
| Noch keine Aufgaben | Haus mit 6 × „Nichts geplant“, Kachel 🏡 „Der Haushaltsplan ist noch leer.“ Erwachsene: + [Erste Aufgabe anlegen]; Kind: „Aufgaben im Haushalt legen die Eltern an.“ Rechte Spalte ausgeblendet |
| Für heute alles geschafft | Grüne Zeile ✨ „Für heute ist alles geschafft.“ + „Als Nächstes: … (Do)“ |
| Filter ohne Treffer | „Hier ist gerade nichts dran.“ + [Filter aufheben] |
| Bereich gewählt | Zimmer mit Ring, in der Liste Chip „Nur Wäsche ✕“ |
| Abhaken | Zeile sofort abgehakt, Toast 5 s „Biomüll rausbringen erledigt · Wieder dran: Mi 16. Dezember“ + Rückgängig. POST erst danach (E2) |
| Löschen | Zeile sofort ausgeblendet, Toast 5 s + Rückgängig, DELETE erst danach (E2) |
| Speichern läuft | „Wird gespeichert …“, doppeltes Absenden gesperrt |
| Fehler einer Aktion | Toast im Fehlerstil mit Server-Text, Zustand springt zurück |

Beim Verlassen der Seite oder im Hintergrund wird eine wartende Aktion sofort gesendet. Wird eine zweite Aufgabe abgehakt, geht die erste sofort raus.

### Rechte in der Oberfläche

| Aktion | Admin | Elternteil | Kind |
|---|---|---|---|
| Alles ansehen, filtern | ja | ja | ja |
| Anlegen, bearbeiten, löschen | ja | ja | nein: Knöpfe und „Haushaltsaufgabe“ im Plus fehlen |
| Abhaken | alle | alle | nur eigene, sonst Schloss „Nur Miriam oder ein Elternteil kann das abhaken.“ |

### Interaktionen

- **Zimmer:** filtert die Liste. **Zeile:** öffnet für alle das Detail (Desktop und Tablet als Dialog 440 mit demselben Inhalt wie das Sheet in `56`). Das Kästchen hakt ab, der Stift öffnet das Formular.
- **Kommende Aufgaben:** Antippen öffnet ebenfalls das Detail. Vorzeitig erledigen geht dort über „Erledigt“, nicht über ein Kästchen (E6).
- **Tastatur:** `N` = neue Aufgabe, Enter öffnet, Leertaste hakt ab, Esc schließt.

## 8. Responsive Breakpoints

| Breite | Aufbau | Zimmer | Formular |
|---|---|---|---|
| ≥ 1600 | Haus 488 · Liste · rechts 340 | 2 × 3 | Dialog 640 |
| 1200–1599 | Haus 400 · Liste; „Wer macht wie viel?“ und „Gerade geschafft“ nebeneinander darunter, Seite scrollt | 2 × 3 | Dialog 640 |
| 600–1199 | 1 Spalte (Referenz `55`) | 3 × 2 | Dialog 640 |
| < 600 | Mobile (Referenz `54`) | 3 × 2 | Bottom-Sheet |

## 9. Design-Tokens

Es kommen **keine neuen Tokens** dazu.

| Zweck | Token |
|---|---|
| Person | `resolveMemberColor()` (Avatar, Kästchen, Balken) |
| Dach | `accent.clay` (Verlauf hell → dunkel), abends gedämpft |
| Wand, Zimmer ohne Licht | `background.surfaceSolid`, `action.primarySoft` |
| Licht an | `accent.butterSoft` → `accent.butter`, per `color-mix` aufgehellt bzw. abends abgedunkelt |
| Haken, Ring | `status.success` |
| Rasen | Farbskala `sage.300`, abends `action.primarySoft` |
| Überfällig | `accent.claySoft` (Fläche), `accent.clay` (Rand, Text, Schild im Zimmer) |
| Auswahl | `action.primary` |
| Fokus | `focus.ring` 2 px, Abstand 3 |
| Maße | `radius.card` 26, `radius.md` 18, `radius.control` 12, `size.touchTarget` 44 |

## 10. Accessibility

- **Haus:** `group` „Bereiche im Haus“. Zimmer = `button` mit `aria-pressed` und Name „Putzen: seit gestern überfällig, 1 Aufgabe“. Zeichnungen `aria-hidden`.
- **Ring:** Text „2 von 6 Bereichen fertig“.
- **Personen-Chips, Bereich, Person, Wiederholung, Datum:** `radiogroup`.
- **Zeilen:** Liste mit `h2`-Köpfen. Kästchen = `checkbox` mit Label „Bad putzen erledigt, Miriam, überfällig seit gestern“. Schloss mit Textalternative.
- **Toast:** `role="status"`, Rückgängig per Tastatur erreichbar, die Zeit hält bei Fokus und Hover an.
- **Farbe ist nie allein Träger:** Das Licht wird immer vom Status-Text begleitet.
- **Größen:** UI-Text min. 12 px (Desktop) bzw. 13 px (Mobile). Ausnahme: Zimmer-Status auf Mobile 11,5/800. Touch 44 × 44 (Tablet 52 für Kopf und Chips).
- **Bewegung:** Licht geht in 400 ms aus, wenn das letzte Fällige im Zimmer erledigt ist. Bei `prefers-reduced-motion` ohne Übergang.

## 11. Abnahme-Checkliste

- [ ] **Referenzen:** Desktop 1920 × 1080 neben `52` und `53`; Tablet 800 × 1280 neben `55`; Mobile neben `54`.
- [ ] **Demo-Daten wie im Mockup:** 12 Aufgaben (1 überfällig, 4 heute, 5 in 7 Tagen, 2 später), 5 Erledigungen.
- [ ] Haus mit 6 eigenen Zeichnungen; Licht an genau in Zimmern mit fälligen Aufgaben.
- [ ] Zimmer und Person filtern, Auswahl steht in der URL und lässt sich aufheben.
- [ ] Ring zählt richtig: 2/6, 6/6 „Alles frisch!“, leer 0/6.
- [ ] Abhaken und Löschen mit 5 s Rückgängig; Senden erst danach, beim Verlassen sofort.
- [ ] „Wieder dran“ stimmt mit dem Server überein (heute fällig, überfällig, Monatsende).
- [ ] **Rechte:** Kind ohne Planen, Bearbeiten, Löschen; hakt nur eigene ab.
- [ ] Laden, Fehler, leer (Erwachsene und Kind), alles geschafft, Filter ohne Treffer geprüft.
- [ ] Tastatur und Screenreader laut Abschnitt 10, sichtbarer Fokus überall.
- [ ] Abend und Nacht laut Abschnitt 5; `contrast-check` grün.
- [ ] Farben nur über Tokens; `no-raw-colors.mjs` grün; alle Dateien < 200 Zeilen.
- [ ] Keine neuen Dependencies, keine API-, Typ- oder PHP-Änderung.
- [ ] `npm run build` grün.

## 12. Entscheidungen

| # | Frage | Entscheidung | Stand |
|---|---|---|---|
| E1 | **Kinder.** | Sehen alle Aufgaben, haken nur eigene ab. Bei den anderen ein Schloss. | freigegeben |
| E2 | **Rückgängig.** Die API kann eine Erledigung nicht zurücknehmen. | Abhaken und Löschen werden 5 s verzögert gesendet (gemeinsamer `UndoToast`). | freigegeben |
| E3 | **API und Datenbank.** | Bleiben unverändert. | freigegeben |
| E4 | **Person und Haus.** | Der Personen-Filter wirkt auch auf das Haus: Licht und Ring zeigen dann nur die Aufgaben dieser Person. Die rechte Spalte bleibt für alle. | Vorschlag |
| E5 | **Verteilung.** | Anzahl aktiver Aufgaben je Person, ohne Rangliste und ohne Gewichtung. | Vorschlag |
| E6 | **Vorzeitig erledigen.** | Bleibt möglich, aber nur über „Erledigt“ im Detail, damit niemand aus Versehen die Zukunft abhakt. | Vorschlag |
| E7 | **Zeichnungen.** | Eigene SVGs im Code, keine Bilddateien. Ihre Farben kommen aus Tokens bzw. `color-mix`. | Vorschlag |
| E8 | **Mobile.** | „Wer macht wie viel?“ entfällt, Neu nur über das globale Plus. | Vorschlag |
