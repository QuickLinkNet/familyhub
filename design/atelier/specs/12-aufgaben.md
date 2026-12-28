# 12 · Aufgaben & Routinen „Tageslauf“

Freigegeben vom Product Owner am 13.12.2026, inklusive der Vorschläge E1–E7 aus Abschnitt 12.

**Verbindliche Bilder:**
- `reference/27-aufgaben-desktop-1920x1080.webp`: hell, als Jonas (Admin), Zeile „Winterreifen-Termin“ mit Hover, Schritt „Hausaufgaben“ im Tastaturfokus
- `reference/28-aufgaben-desktop-abend-1920x1080.webp`: Abendmodus, als Paul (Kind), gerade erledigt + Rückgängig
- `reference/29-aufgaben-tablet-800x1280.webp`: Tablet hochkant, hell, als Miriam (Elternteil)
- `reference/30-aufgaben-mobile-hell-abend-390x844.webp`: links hell als Jonas, rechts Abend als Paul (je 390 × 844 bei 2×)
- `reference/31-aufgaben-zustaende.webp`: Leer (Eltern/Kind), alles geschafft, Laden/Fehler, Formulare (Aufgabe neu/bearbeiten, Routine), lange Texte und viele Aufgaben, Toasts und Rückgängig, Fokus, Rechte, Tablet Abend, 4 × Mobile-Sheets
- `reference/32-aufgaben-masse.webp`: **Maßreferenz** (Raster, Zeilen-Anatomie, Breakpoints, Tablet/Mobile, Schrift)

**Mockup-Quellen:** `mockups-source/aufgaben.html` (`?theme=dark&as=paul`), `aufgaben-tablet.html` (`?theme=dark`, `?state=dialog|routine`), `aufgaben-mobile.html` (`?state=add|edit|detail|routine|menu|empty|toast|load|error`, `&as=paul`, `&theme=dark`), `aufgaben-board.html`, `aufgaben-masse.html`, gemeinsam `aufgaben.css` + `aufgaben.js`. Werte daraus ablesen, den Code nicht kopieren.
**Route:** `/tasks` · Feature-Ordner `src/features/tasks/` und `src/features/routines/`.

## 0. Was bleibt (nicht anfassen)

- **Daten und API:** `taskApi.ts`, `useTasks.ts`, `types/task.ts`, `routineApi.ts`, `useRoutines.ts`, `types/routine.ts`, `useRewards`, die Datenbank, alle PHP-Dateien und Endpunkte bleiben unverändert. Einzige Ergänzung im Frontend: siehe E2 (Abschnitt 12).
- **Gespeicherte Werte:** `priority` (`LOW`/`MEDIUM`/`HIGH`), `status` (`OPEN`/`PENDING_VERIFICATION`/`COMPLETED`), `routinePeriod`, `repeatDays` (1 = Mo … 7 = So), `rewardPoints`, Mitgliedsfarben.
- **Reihenfolge:** wie die API liefert (offen → wartet → erledigt, dann Fälligkeit, dann neueste). Routinen nach Tageszeit, dann Titel. Gruppierung wie heute in `groupTasks()` (`isDueBy`, `localDate`).
- **Limits (Server prüft):** Aufgabe Titel 2–140, Beschreibung ≤ 2000, Sterne 0–100, Sterne nur mit Person. Routine Titel 2–100, Beschreibung ≤ 1000, 2–12 Schritte à 2–100 Zeichen, mindestens 1 Wochentag, Person Pflicht. Die Sterne-Auswahl bleibt 0 · 1 · 2 · 3 · 5 · 10 · 15 · 20.
- **Rechte (Server prüft):** Aufgabe anlegen, bearbeiten, löschen, bestätigen sowie alle Routinen-Vorlagen nur `ADMIN` und `PARENT` (`requireAdult`, im Frontend `canManage`). Abhaken dürfen alle, **Kinder nur Aufgaben und Routinen, die ihnen zugeordnet sind** (403 sonst). Nur offene Aufgaben lassen sich bearbeiten (409).
- **Es gibt keinen Endpunkt zum Zurücknehmen** von „erledigt“ (Aufgabe oder Routinen-Schritt). Rückgängig funktioniert deshalb nur als verzögertes Senden (Abschnitt 7, E1).
- **Texte, die bleiben:** „Aufgaben & Routinen“, „Der Tag kann starten“, „Lege eine Aufgabe oder die erste Familienroutine an.“, „Aktuell sind keine Aufgaben für die Familie offen.“, „Erste Routine anlegen“, „Demnächst“, „Eltern-Check“, „Wähle eine Person aus, damit die Sterne gutgeschrieben werden können.“, alle Fehlertexte.

## 1. Ziel und Nutzungsszenario

Die Seite beantwortet in **zwei Sekunden**: *Was ist jetzt dran, und wer ist dran?*

- **Morgens und nachmittags (Tablet am Kühlschrank, Handy):** Kinder sehen ihre aktuelle Routine als Karte mit großen Kästchen und haken Schritt für Schritt ab. Der Ring zeigt, wie viel noch fehlt.
- **Zwischendurch (alle):** Aufgaben des Tages auf einen Blick, Überfälliges und Wichtiges zuerst. Jede Zeile zeigt, wer zuständig ist und wie viele Sterne es gibt.
- **Abends (Eltern, Desktop/Tablet):** Erledigtes mit Eltern-Check bestätigen, neue Aufgaben und Routinen anlegen, Sterne im Blick.

## 2. Informationsarchitektur

```
/tasks
├─ Kopf: Eyebrow „Aufgaben · {Wochentag, Datum} · {n} Aufgaben offen“, Titel „Was ist heute dran?“
│        Eltern: [Aufgabe] [Routine] [Verwalten] · Kind: eigener Sterne-Stand
├─ Personen-Filter (Alle · Jonas · Miriam · Paul · Lina · Ida, Zähler je Person)
├─ Board
│  ├─ Tageszeiten (Morgen · Nachmittag · Abend), aktuelle vorausgewählt
│  ├─ Routinen der gewählten Tageszeit (RoutineRun-Karten) + ältere Aufgaben mit routinePeriod
│  ├─ Aufgaben heute (offen + fällig bis heute, ohne Tageszeit)
│  └─ Heute erledigt (aufklappbar)
├─ Rechte Spalte: Sterne (Kinder) · Bitte bestätigen (nur Eltern) · Demnächst
└─ Überlagerungen: Aufgabe neu/bearbeiten, Routine neu/bearbeiten, Routinen verwalten, Detail (Mobile), Toast
```

- Filter und Tageszeit merkt sich die URL (`?person={id}&zeit=MORNING`). Ohne Parameter: „Alle“ und die aktuelle Tageszeit (Morgen bis 11:59, Nachmittag 12:00–17:59, Abend ab 18:00, Haushalts-Zeitzone).
- Der Filter wirkt auf Routinen, Aufgaben und Demnächst. Zähler am Chip = offene Aufgaben heute der Person (ohne Routinen, ohne „wartet“).
- „Demnächst“ = `grouped.upcoming`, „Heute erledigt“ = abgeschlossen heute (`wasCompletedOn`), ersetzt „Zuletzt erledigt“.
- Dashboard-Karte (`TasksRoutinesCard`, `02 §6`) und Wand (`WallTasks`) bleiben laut `02`, nutzen aber dieselbe `TaskRow` und denselben Routinen-Ring.

## 3. Desktop-Aufbau (≥ 1200)

Referenz `27` / `28`, Maße `32` (M1, M2).

- **Raster:** Sidebar 288 · Abstand 28 · Hauptbereich mit Zeilen 92 (Kopf) / 44 (Filter) / Rest, Abstand 22. Unten Board `1fr` + rechte Spalte 400 (1200–1599: 340), Abstand 22.
- **Kopf:** Eyebrow, Titel Instrument Serif 46 „Was ist *heute dran?*“ (Teil in Caveat, Ton-Farbe, Doodle). Rechts für Eltern: Primär „Aufgabe“, Sekundär „Routine“, Symbol-Knopf „Routinen verwalten“ (44, `aria-label`). Für Kinder stattdessen die Pille „★ 42 Sterne · noch 8 bis 🎬“.
- **Personen-Filter:** Chips 44 hoch, Avatar 32, Name 14/700, Zähler 26. Aktiv: weiße Fläche, Ring 2 `action.primary`. Das eigene Profil trägt „(ich)“. `radiogroup`, Pfeiltasten.
- **Board (Glas):** Padding 22/26.
  - **Tageszeiten:** 3 Kacheln à 72, Abstand 12, Radius 20. Symbol 40 (Sonne · Dämmerung · Mond), Name 16/800, Status 13/600 („✓ Alle 3 geschafft“, „0 von 2 geschafft“, „3 Routinen · ab 18 Uhr“). Aktuelle Tageszeit trägt das Etikett „jetzt“. Gewählt: weiß, Ring 2.
  - **Routinen-Karten:** 2 Spalten, Abstand 16, Radius 22, Padding 16, oben 4 px Linie in Personen-Farbe. Kopf: Avatar 32 · Titel 16,5/800 · „Paul · 2 von 4“ · Ring 44 (Zahl „2/4“, fertig = Haken). Schritte 46 hoch, Radius 14, Kästchen 28. Erledigte Schritte: Fläche Personen-Soft, Kästchen gefüllt, Text durchgestrichen. Fertige Karte: Fläche gedämpft, Ring mit Haken.
  - **Aufgaben heute:** Kopf 30 („AUFGABEN HEUTE 6“, rechts „Überfällig und Wichtig zuerst“). Zeilen in **2 Spalten** (1200–1599: 1 Spalte), Abstand 8 × 12, zeilenweise befüllt. Zeile siehe Abschnitt 6 (`TaskRow`).
  - **Heute erledigt:** Zeile 52, aufklappbar, startet zu. Aufgeklappt: erledigte Zeilen mit „{Name} · 07:40“.
- **Rechte Spalte:** Glas-Karten, Padding 18/20, Abstand 22.
  - **Sterne:** je Kind Avatar 40, Name 15/800, Zahl Instrument Serif 28 mit Stern, Balken 8 in Personen-Farbe bis zur nächsten Belohnung, darunter „noch 8 bis 🎬 Kinoabend“. Kopf-Link „Schätze ›“ zu `/rewards`. Für Kinder ist die eigene Zeile hervorgehoben (Personen-Soft).
  - **Bitte bestätigen (nur Eltern, nur wenn vorhanden):** Zeilen 60 auf Butter-Soft: Avatar, Titel, „Ida · seit 15:10 · ★ 3“, Knopf „Bestätigen“ (40, Erfolgsgrün).
  - **Demnächst:** Zeilen 48: Datumskachel 42 („FR 11“), Titel 14,5/700, Avatar.
- **Formulare:** Aufgabe und Routine öffnen als **Dialog 560**, zentriert (nicht inline, weil sie viele Felder haben). Inhalt siehe Abschnitt 6.

## 4. Tablet- und Mobile-Aufbau

**Tablet 600–1199 (Referenz `29`, hochkant 800 × 1280):** eine Spalte, Rand 28, Titel 40. Kopf-Knöpfe 52 („Aufgabe“ + Symbol-Knöpfe Routine und Verwalten). Filter-Chips 52, wischbar. Tageszeiten 3 × 76. Routinen 2 Spalten, Schritte 52, Kästchen 30. Danach **Sterne-Streifen** (3 Karten nebeneinander). Dann Aufgaben in 1 Spalte (min. 68, Bearbeiten/Löschen 44 × 44 **immer sichtbar**). Wartende Aufgaben stehen für Eltern in der Liste mit „Bestätigen“ (keine eigene Karte). Navigation unten (80 hoch, 7 Ziele, `03 §3`). Formulare als Dialog 560.

**Mobile < 600 (Referenz `30`, Board `31` F1–F4, Maße `32` M4):**
- Status 50 → Kopf (Eyebrow „Aufgaben · Mi 9. Dez · 6 offen“, Titel 30, rechts ⋯ 44 für Eltern bzw. Sterne-Pille für Kinder) → Filter-Chips 40 (wischbar bis zur Kante) → Tageszeiten 3 × 56 ohne Symbol, Kurztext → Routinen 1 Spalte (erste Karte offen, weitere nur Kopf mit Ring, antippen klappt auf) → Aufgaben kompakt → Heute erledigt.
- **Aufgabenzeile kompakt:** min. 60, ohne Knöpfe und Namen, nur Avatar 32. **Kästchen antippen = erledigen, Rest der Zeile = Detail-Sheet** (Beschreibung, Für, Fällig, Wichtigkeit, Sterne; Eltern: Erledigt · Bearbeiten · Löschen; Kind bei fremder Aufgabe: nur lesen + Schloss-Hinweis).
- **Neue Aufgabe:** über das globale Plus der Tab-Leiste (`QuickCreateSheet` → „Aufgabe“), kein zweites Plus auf der Seite. Neue Routine, Verwalten und Schätze über ⋯ im Kopf, darunter das Profilmenü.
- **Sheets:** Radius 30 oben, Griff 40 × 5, Padding 18, Felder 48, Auswahl-Chips 38, Fuß zwei Knöpfe à 50 %. Aufgabe-Sheet ohne Beschreibung (im Detail ergänzbar), Routine-Sheet fast bildschirmhoch.
- **Toast** 112 über der Unterkante, über der Tab-Leiste. Tab-Leiste unverändert, „Aufgaben“ aktiv.

## 5. Abend- und Nachtmodus

- **Abend (`semantic.dark`):** Glas und Hintergrund wie `04`/`06`. Personen-Farben nutzen den `night`-Wert der Palette für Linie, Ring, Kästchen-Füllung, Balken und Akzent-Text; Personen-Soft = `night` mit 14 % Deckkraft. Haken dunkel (`action.onPrimary`). Sterne und „wartet“ in `chip.starText`/`chip.starBg`, Überfällig in `chip.warnText`/`warnBg`, „Wichtig“ behält den `urgent`-Verlauf. Toast wird hell (`text.primary` als Fläche, „Rückgängig“ in `accent.clayDark`). Fokus `focus.ring` dunkel (`#b5dbff`).
- **Nacht (`semantic.night`, Tablet nachts):** wie Abend, Hintergrund `night`, **kein Blur** (Glas = `surfaceSolid`), keine Hover-Schatten, Doodle gedimmt. Die Wand-Ansicht nutzt dieselbe Zeile und Karte mit Nacht-Werten.
- Kontraste ≥ 4,5 : 1 für Text, ≥ 3 : 1 für Kästchen-Rand, Ring und Knöpfe (`tools/contrast-check.mjs`).

## 6. Komponentenliste (je < 200 Zeilen, lesbar formatiert)

| Komponente | Ebene | Aufgabe | Ersetzt |
|---|---|---|---|
| `currentPeriod()` | util | aktuelle Tageszeit aus Uhrzeit (12/18 Uhr) | – |
| `taskChips(task)` | util | Chips in fester Reihenfolge: Überfällig · Wichtig · Wiederholung · Sterne · Eltern-Check | Chip-Logik in `TaskCard` |
| `TasksHeader` | molecule | Eyebrow, Titel, Eltern-Knöpfe bzw. Kind-Sterne | `PageHeader`-Aktionen in `TasksPage` |
| `AssigneeFilter` | molecule | Personen-Chips mit Zähler, `radiogroup`, wischbar | – |
| `PeriodTabs` | molecule | 3 Tageszeit-Kacheln, `tablist`, Kurzform Mobile | `periodConfig`-Überschriften |
| `RoutineRunCard` | organism | Karte mit Linie, Ring, Schritten; Varianten `open` / `collapsed` | gleichnamig (neu gestaltet) |
| `RoutineStepRow` | atom | Schritt 46/52 mit Kästchen | Inline in `RoutineRunCard` |
| `ProgressRing` | atom | Ring 44 mit „2/4“ bzw. Haken (gemeinsam mit Dashboard `02 §6`) | `LinearProgress` |
| `TaskRow` | molecule | Varianten `regular` / `compact` / `waiting` / `done`; Kästchen oder Avatar | `TaskCard` |
| `TaskSection` | molecule | Kopf + Raster der Zeilen, „Alle {n} anzeigen“ ab 8 | gleichnamig |
| `StarsPanel` | organism | Sterne je Kind + nächstes Ziel (aus `useRewards`); Variante `strip` (Tablet), `pill` (Kind-Kopf) | – |
| `VerifyPanel` | organism | „Bitte bestätigen“ mit `useVerifyTask` | Knopf in `TaskCard` |
| `UpcomingList` | molecule | Demnächst mit Datumskachel | `TaskSection` „Demnächst“ |
| `DoneTodayToggle` | molecule | „Heute erledigt {n}“ aufklappbar | `TaskSection` „Zuletzt erledigt“ |
| `TaskForm` | organism | Formular-Inhalt; Hüllen: `TaskDialog` (Desktop/Tablet), `TaskSheet` (Mobile) | `TaskDialog` (neu gestaltet) |
| `RoutineForm` | organism | Formular-Inhalt; `RoutineDialog` / Sheet | `RoutineDialog`, `RoutineStepFields` (neu gestaltet) |
| `RoutineManagerDialog` | organism | bleibt, Zeilen im neuen Stil | gleichnamig |
| `TaskDetailSheet` | organism | Mobile-Detail mit Erledigt/Bearbeiten/Löschen bzw. nur lesen | – |
| `MemberPicker` | molecule | Auswahl-Chips mit Avatar (Aufgabe: inkl. „Niemand“) | MUI-`Select` |
| `UndoToast` | molecule | **gemeinsam mit Pinnwand und Einkauf** (`10 §4`, `11 §6`) | – |
| `TasksEmptyState` | molecule | nichts angelegt (Eltern/Kind), alles geschafft | `EmptyStateCard`-Nutzung |
| `useDeferredComplete` | hook | verzögertes Abhaken mit Rückgängig (E1), sendet bei Ablauf, Seitenwechsel oder `visibilitychange` | – |

`TasksPage` wird zur reinen Zusammensetzung (< 200 Zeilen). Personen-Farben nur über `resolveMemberColor()` (`02`, `MemberAvatar`).

### Aufgaben-Formular (Dialog 560 / Sheet)

Eyebrow („Sehen alle in der Familie“ bzw. „Angelegt von … · Datum“), Titel Instrument Serif 30, Schließen 40. Felder: **Was ist zu tun?** (Zähler /140) · **Beschreibung** optional (74 hoch, /2000) · **Für wen?** Chips „Niemand“ + Mitglieder mit Avatar · **Fällig** Chips Ohne · Heute · Morgen · Datum … (öffnet Datumswahl) · **Wichtigkeit** Niedrig · Normal · Wichtig · **Sterne** Keine · 1 · 2 · 3 · 5 · 10 · 15 · 20 · Hinweis (Info-Farbe), wenn Sterne ohne Person · Zeile **Eltern-Check** mit Schalter. Fuß: Bearbeiten zusätzlich „Löschen“ (Text-Knopf rot) links; „Abbrechen“, „Hinzufügen“/„Speichern“. Absenden gesperrt bei leerem Titel oder Sternen ohne Person (wie heute).

### Routinen-Formular

**Name** (/100) · **Für wen?** (Pflicht, Chips) · **Tageszeit** (3 Chips mit Symbol) · **An diesen Tagen** Mo–So als Chips, Kurztext „Täglich“/„Werktags“ · **Schritte** (2–12): Zeilen 46 mit Griff, Nummer, Text, Entfernen; „+ Schritt hinzufügen“ · Bearbeiten: Zeile **Aktiv** (Schalter, `isActive`) und „Löschen“. Reihenfolge per Griff oder Alt+Pfeil.

## 7. Zustände, Rechte und Interaktionen

### Zustände

| Zustand | So sieht es aus |
|---|---|
| Laden | Skelett: Filter-Chips, 3 Tageszeit-Kacheln, 1 Karte, 2 Zeilen in Glas-Grau. Kein zentraler Spinner |
| Fehler beim Laden | Hinweis-Leiste je Quelle („Die Aufgaben …“ / „Die Routinen konnten nicht geladen werden.“) + [Nochmal] (`refetch`); geladene Teile bleiben sichtbar |
| Nichts angelegt (Eltern) | Gestrichelte Kachel 🌱, „Der Tag kann starten.“, Text wie heute, Primär „Erste Routine anlegen“ + „Aufgabe“ |
| Nichts angelegt (Kind) | wie oben ohne Knöpfe, „Aktuell sind keine Aufgaben für die Familie offen.“ + Schloss „Aufgaben und Routinen legen Eltern an.“ |
| Alles geschafft | 🎉 „Alles erledigt – stark!“, „Für heute ist nichts mehr offen.“ + Hinweis auf spätere Routinen; „Heute erledigt“ bleibt |
| Tageszeit ohne Routinen | Kachel zeigt „keine Routine“; Board zeigt direkt die Aufgaben |
| Aufgabe abhaken | Kästchen sofort gefüllt, Titel durchgestrichen, Zeile gedämpft. Toast 5 s „{Titel} erledigt · +2 Sterne“ + Rückgängig. **POST `/complete` erst nach Ablauf** (E1). Danach wandert sie nach „Heute erledigt“ |
| Mit Eltern-Check | gleicher Ablauf, Toast „{Titel} · wartet auf Eltern-Check“. Danach: Kästchen wird Sanduhr auf Butter, Chip „Wartet auf Eltern“ (Kind), Eintrag unter „Bitte bestätigen“ (Eltern) |
| Routinen-Schritt abhaken | Schritt sofort erledigt, Ring zählt hoch, Toast 4 s „„{Schritt}“ abgehakt“ + Rückgängig, POST danach. Letzter Schritt: Karte zeigt kurz „{Titel} geschafft! 🎉“ und wird gedämpft |
| Bestätigen (Eltern) | Zeile verschwindet aus „Bitte bestätigen“, Toast 5 s „Bestätigt · Ida bekommt 3 Sterne“ + Rückgängig, POST `/verify` danach |
| Aufgabe löschen (Eltern) | Sofort ausgeblendet, Toast 5 s „„{Titel}“ gelöscht“ + Rückgängig, DELETE danach (E2) |
| Speichern läuft | Knopf „Wird gespeichert …“, doppeltes Absenden gesperrt |
| Fehler einer Aktion | Toast im Fehlerstil mit Server-Text (z. B. 403 „Kinder können nur eigene Aufgaben abschließen.“, 409 „Nur offene Aufgaben können bearbeitet werden.“); Zeile springt zurück, Eingaben bleiben |
| Lange Texte | Titel brechen um (nie abschneiden). Beschreibung in der Zeile 1 Zeile mit …, voll im Detail/Formular. Chips brechen in eine 2. Zeile. Routinen-Schritte brechen um |
| Viele Aufgaben | Pro Abschnitt 8 Zeilen, dann „Alle {n} Aufgaben anzeigen“. Viele Routinen: Karten laufen im Raster weiter, Mobile ab der 2. Karte nur Kopf |

### Rechte in der Oberfläche

| Aktion | Admin | Elternteil | Kind |
|---|---|---|---|
| Ansehen, filtern, Tageszeit wechseln | ja | ja | ja |
| Eigene Aufgabe / eigenen Routinen-Schritt abhaken | ja | ja | ja |
| Fremde oder nicht zugeordnete Aufgabe abhaken | ja | ja | nein: Avatar der Person statt Kästchen; Detail „Nur {Name} kann sie abhaken.“ |
| Fremden Routinen-Schritt abhaken | ja | ja | nein: gestricheltes Kästchen + „Nur {Name} hakt diese Schritte ab.“ |
| Aufgabe anlegen, bearbeiten, löschen | ja | ja | nein: keine Kopf-Knöpfe, keine Zeilen-Knöpfe, kein ⋯ |
| Routine anlegen, bearbeiten, pausieren, löschen | ja | ja | nein |
| Eltern-Check bestätigen | ja | ja | nein: Chip „Wartet auf Eltern“, keine Karte |
| Sterne sehen | alle | alle | alle, eigene Zeile hervorgehoben |

Nicht erlaubte Aktionen werden **ausgeblendet**, nicht ausgegraut. `canManage` und `allowed` (Rolle + `assignedMember.id === user.id`) bleiben die einzigen Quellen. Antwortet der Server trotzdem 403, kommt der Fehler-Toast.

### Interaktionen

- **Desktop:** Kästchen klicken = erledigen. Titel klicken öffnet das Formular (Eltern) bzw. das Detail (Kind). Stift/Papierkorb erscheinen bei Hover und `:focus-within`.
- **Tastatur:** Leertaste hakt ab, Enter öffnet, Entf löscht (Eltern, mit Rückgängig), Esc schließt Dialoge. Fokus bleibt nach dem Abhaken auf derselben Position (nächste Zeile).
- **Touch:** alle Ziele ≥ 44 × 44, Tablet 52. Kein Wischen zum Löschen (zu leicht versehentlich).

## 8. Responsive Breakpoints

| Breite | Aufbau | Routinen | Aufgaben | Formulare | Zeilen-Aktionen |
|---|---|---|---|---|---|
| ≥ 1600 | Board + rechte Spalte 400 | 2 Spalten | 2 Spalten | Dialog 560 | bei Hover/Fokus |
| 1200–1599 | Board + rechte Spalte 340 | 2 Spalten | 1 Spalte | Dialog 560 | bei Hover/Fokus |
| 900–1199 | 1 Spalte, Sterne als Streifen, Bestätigen in der Liste | 2 Spalten | 1 Spalte | Dialog 560 | immer sichtbar |
| 600–899 | wie oben (Tablet hochkant, Referenz `29`) | 2 Spalten | 1 Spalte | Dialog 560 bzw. Vollbreite − 32 | immer sichtbar, 44 |
| < 600 | Mobile | 1 Spalte, ab 2. Karte zu | 1 Spalte kompakt | Bottom-Sheet | Zeile → Detail-Sheet |

Breakpoints aus `tokens.breakpoint` (`sm 600`, `md 900`, `lg 1200`, plus 1600 wie Pinnwand/Einkauf). Keine eigenen Werte in Komponenten.

## 9. Design-Tokens

Es kommen **keine neuen Tokens** dazu.

| Zweck | Token |
|---|---|
| Person (Zuständigkeit) | `member.palette[]` über `resolveMemberColor()`: `.base` (Linie oben an der Routinen-Karte) · `.avatar` (Avatar, Ring, Kästchen erledigt, Sterne-Balken) · `.text` (Ring-Haken) · `.soft` (erledigter Schritt, eigene Sterne-Zeile) · `.night` (Abend/Nacht für alle) |
| Flächen | `background.surface` (Glas), `background.elevated`, `background.surfaceSolid` (Dialog, Sheet), `background.scrim` |
| Text | `text.primary` / `secondary` / `tertiary` |
| Wichtig | `urgent.from` → `urgent.to` (Chip), `urgent.line` (Linie links) |
| Sterne, wartet | `chip.starText` / `chip.starBg`, Stern-Symbol `member.palette.butter.avatar` |
| Überfällig | `chip.warnText` / `chip.warnBg` |
| Bestätigen, erledigt | `status.success` (Knopf), `chip.okText` (Haken im Status) |
| Hinweis | `status.info` / `status.infoSoft` |
| Kästchen offen | `border.strong` (≥ 3 : 1) |
| Aktiv (Filter, Tageszeit, Chips) | `action.primary` als Ring 2 |
| Fokus | `focus.ring` 2 px, Abstand 3 |
| Fehler | `status.error`, `status.errorSoft`; Toast `action.strong` |
| Maße | `radius.card` 26, `radius.md` 18 (Zeile), `radius.control` 12, `size.touchTarget` 44 |

## 10. Accessibility

- **Struktur:** `h1` Seitentitel, jede Zone eine `section` mit Überschrift. Filter `role="radiogroup"`, Tageszeiten `role="tablist"`/`tab` mit `aria-selected`, Pfeiltasten wechseln. Aufgaben und Schritte sind Listen (`role="list"`).
- **Abhaken:** echte Checkbox, `aria-label` „{Titel} erledigen“ bzw. „{Schritt} abhaken“, Klickfläche 44 × 44. Wartende Aufgabe: kein Checkbox-Element, sondern Status-Text „Wartet auf Bestätigung“.
- **Fremde Aufgabe (Kind):** statt Checkbox der Avatar mit `aria-hidden`, dazu sichtbarer bzw. per `aria-describedby` verbundener Text „Nur {Name} kann sie abhaken“.
- **Zusammenfassung pro Zeile** für Screenreader: „Pfandflaschen wegbringen, für Paul, seit gestern überfällig, 2 Sterne“.
- **Ring:** `role="img"` mit „2 von 4 Schritten“. Fortschritt nie nur über Farbe: Zahl im Ring, Haken bei fertig.
- **Formulare:** echte Labels, Zähler per `aria-describedby`, Auswahl-Chips als `radiogroup` (Mehrfach: Tage als Checkboxen). Fokus ins erste Feld, Esc schließt, Fokus zurück zum Auslöser. Fehler per `role="alert"` am Feld.
- **Toasts:** `role="status"` (Fehler `role="alert"`), Rückgängig per Tab erreichbar, Countdown pausiert bei Fokus/Hover. Ergebnis zusätzlich per `aria-live="polite"`.
- **Fokus:** `focus.ring` 2 px mit Abstand 3 auf allen Bedienelementen, auf Zeilen und Schritten als Ring um die Zeile (Referenz `31` C3).
- **Größen:** UI-Text min. 12 px (Desktop) bzw. 13 px (Mobile), Touch 44 × 44 (Tablet 52). Caveat nur im Titel-Doodle.
- **Bewegung:** Abhaken 160 ms (Füllung), Wandern nach „Heute erledigt“ 200 ms, Ring 300 ms. Bei `prefers-reduced-motion` ohne Animation. Kein Konfetti, nur das 🎉 im Text.
- **Farbe ist nie allein Träger:** Wichtig = Text + Linie, Überfällig = Text + Uhr, Zuständigkeit = Avatar-Buchstabe + Name.

## 11. Abnahme-Checkliste

- [ ] Desktop 1920 × 1080 neben `27` (hell, Admin) und `28` (Abend, Kind); Tablet 800 × 1280 neben `29`; Mobile neben `30` (hell + Abend).
- [ ] Demo-Daten wie im Mockup: 8 Routinen-Läufe (3 Morgen fertig, 2 Nachmittag, 3 Abend), 6 offene Aufgaben (1 überfällig, 1 wichtig mit Beschreibung, 1 ohne Person), 2 wartende, 3 demnächst, 4 erledigt; Sterne Paul 42 · Lina 28 · Ida 13.
- [ ] Desktop, Tablet und Mobile haben je ihr eigenes Layout laut Abschnitt 3, 4 und 8 (keine skalierte Desktop-Ansicht).
- [ ] Tageszeit: aktuelle vorausgewählt, Wechsel per Klick und Pfeiltaste, URL-Parameter.
- [ ] Personen-Filter wirkt auf Routinen, Aufgaben und Demnächst; Zähler stimmen.
- [ ] Abhaken + Rückgängig für Aufgabe (5 s) und Schritt (4 s); POST erst nach Ablauf; beim Verlassen der Seite wird sofort gesendet.
- [ ] Eltern-Check: wartet-Zustand, „Bitte bestätigen“, Bestätigen + Rückgängig, Sterne kommen an (`useRewards` aktualisiert).
- [ ] Aufgabe anlegen (Dialog/Sheet) mit allen Feldern, Hinweis bei Sternen ohne Person, Absenden gesperrt wie heute.
- [ ] Aufgabe bearbeiten und löschen (Eltern, nur offene), Löschen mit 5 s Rückgängig.
- [ ] Routine anlegen, bearbeiten, pausieren, löschen; 2–12 Schritte, Reihenfolge änderbar.
- [ ] Rechte: als Kind keine Kopf-Knöpfe, keine Zeilen-Knöpfe, kein Bestätigen; fremde Aufgaben mit Avatar statt Kästchen, fremde Schritte gestrichelt + Hinweis. Als Eltern alles.
- [ ] Leer (Eltern/Kind), alles geschafft, Laden, Fehler (Aufgaben und Routinen einzeln), lange Texte (140/2000/100 Zeichen), viele Aufgaben (> 8) geprüft.
- [ ] Tastatur und Screenreader laut Abschnitt 10, sichtbarer Fokus überall (Referenz `31` C3).
- [ ] Abend und Nacht laut Abschnitt 5; `contrast-check` grün.
- [ ] Personen-Farben nur über `resolveMemberColor()`; keine Hex-Farben in Komponenten (`no-raw-colors.mjs`); alle Dateien < 200 Zeilen.
- [ ] Keine neuen Dependencies (Drag & Drop der Schritte mit Griff + Tastatur ohne Bibliothek).
- [ ] `npm run build` grün, PHP unverändert, Typen unverändert.

## 12. Entscheidungen (vom Product Owner bestätigt)

| # | Frage | Entscheidung |
|---|---|---|
| E1 | **Rückgängig nach Abhaken.** Die API kann „erledigt“ nicht zurücknehmen. | Verzögertes Senden: Aufgabe 5 s, Schritt 4 s, Bestätigen 5 s; neuer Hook `useDeferredComplete`. Sterne werden dadurch erst nach Ablauf gutgeschrieben. Alternative: sofort senden, kein Rückgängig. |
| E2 | **Aufgaben bearbeiten und löschen** in der Oberfläche. `PUT`/`DELETE /tasks/{id}` gibt es (nur Eltern), im Frontend fehlen Funktion und Hook. | Ja: `updateTask()` und `deleteTask()` in `taskApi.ts` sowie `useUpdateTask`/`useDeleteTask` ergänzen (bestehende Endpunkte, kein Server-Change). |
| E3 | **Wichtigkeit.** Heute Chip für jede Priorität („Niedrig/Mittel/Hoch“). | Nur „Wichtig“ (HIGH) bekommt Chip + Linie, Niedrig/Normal bleiben ruhig. Beschriftung im Formular „Niedrig · Normal · Wichtig“, gespeicherte Werte gleich. |
| E4 | **Personen-Filter** ist neu (nur Frontend). Womit startet ein Kind? | Alle starten mit „Alle“, damit Kinder sehen, was die Familie macht. Alternative: Kinder starten mit sich selbst. |
| E5 | **Zähler.** | Eyebrow und Chip „Alle“ = offene Aufgaben der Familie heute; Navigation bleibt laut `02` (eigene offene Aufgaben). Routinen zählen nicht mit. |
| E6 | **Sterne-Karte.** | Zeigt nur Kinder, jeweils mit nächster Belohnung (günstigste über dem Stand, aus `useRewards`). Eltern-Stände nur auf `/rewards`. |
| E7 | **Tageszeit-Grenzen.** Routinen haben keine Uhrzeit. | Morgen bis 11:59, Nachmittag 12–17:59, Abend ab 18:00 (fest, Haushalts-Zeitzone). |
