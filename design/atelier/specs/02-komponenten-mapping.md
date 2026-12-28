# 02 · Komponenten & Mapping (Bestand → Atelier)

Grundsatz: **Gleiche Daten, gleiche Hooks, gleiche Mutations, gleiche Rechte – neue Optik.** Keine API-Änderung ist nötig. Einzige Ausnahme sind neue *Karten-IDs* (siehe §6); dafür muss die Backend-Validierung geprüft werden.

Die Struktur folgt Atomic Design (`src/components/{atoms,molecules,organisms}`). Jede Datei hat **unter 200 Zeilen**. Feature-spezifische Widgets liegen in `src/features/<modul>/components/`.

---

## 1. Globale MUI-Overrides (damit ALLE Seiten automatisch Atelier tragen)

Ort: `src/theme/atelier/atelierComponents.ts`. Die Datei wird in `createFamilyHubTheme` nur bei `preset.id === 'atelier'` eingemischt. Andere Presets bleiben unverändert.

| MUI-Komponente | Atelier-Stil |
|---|---|
| `MuiCssBaseline` | `body` transparent (Szene liegt darunter), Schrift UI 600, `font-feature-settings: 'tnum' 0`, Fokus-Ring bleibt (3 px `focus.ring`, Offset 2) |
| `MuiCard`, `MuiPaper` (elevation ≥ 1) | Klasse/Styles von `.fh-glass`: Radius 26, Glas-BG, 1 px `border.glass`, `shadow.card`, `backdrop-filter` mit Fallback |
| `MuiButton` `contained` | Pill, Höhe 44 (Wand 56), Verlauf `#34463b → #26332b`, Text `onPrimary`, 700 |
| `MuiButton` `outlined` | Pill, Glas-BG `rgba(255,255,255,.6)`, Rand weiß 70 %, `shadow.btn`, Text `text.primary` |
| `MuiButton` `text` | Link-Stil: `action.primary`, 700, 12,5–14 px, mit Chevron, wenn er navigiert |
| `MuiButton` `color="error"` | Vollton `status.error`, weißer Text (nur destruktiv) |
| `MuiIconButton` | 44 × 44, rund, Glas-BG; Badge = 9 px Punkt in `clay` mit 2 px Papier-Rand |
| `MuiChip` | Höhe 26, Pill, 12/600; Varianten über `color`: `default` (Glas), `warning` → star (Butter), `error` → warn (Ton), `success` → ok (Salbei) |
| `MuiCheckbox` | eigene Icons: abgerundetes Quadrat r = 8, 22 px, Rand 1,8 px; checked = `sage-500` mit weißem Haken. Einkauf: `shape="circle"` |
| `MuiRadio`, `MuiSwitch` | Switch 46 × 28, an = `sage-500` (siehe Board) |
| `MuiOutlinedInput` / `MuiTextField` | Höhe 44, r = 12, BG `rgba(255,255,255,.6)`, Rand weiß; Fokus = 3 px Ring `focus.ring`; Fehler = 1 px `status.error` + Hilfetext in `status.error` |
| `MuiDialog` | r = 34, BG `elevated`, Titel Instrument Serif 30 px, Scrim `rgba(38,48,42,.32)` + `backdrop-filter: blur(4px)` (lite: ohne Blur) |
| `MuiMenu`, `MuiPopover`, `MuiAutocomplete` (Paper) | Glas `elevated`, r = 18, `shadow.floating` |
| `MuiTooltip` | BG `#26332b`, Text Papier, r = 10, 12/700 |
| `MuiSnackbar` + `MuiAlert` | Toast: dunkle Pille `#26332b`, Aktion in `butter`. Alerts inline: getönte `*Soft`-Flächen, r = 18 |
| `MuiTabs`, `MuiToggleButtonGroup` | Segment-Control: Track `rgba(38,48,42,.08)`, aktives Segment weiß mit Schatten |
| `MuiLinearProgress` | Bar 10 px, Track `--fh-track`, Füllung `sage-300 → sage-500` |
| `MuiCircularProgress` | `primary`, Strich 4 |
| `MuiSkeleton` | Papier-Shimmer (`rgba(38,48,42,.06 ↔ .11)`), r = 10; reduced motion: statisch |
| `MuiAvatar` | siehe `MemberAvatar` unten |
| `MuiListItemButton` | NavItem-Stil (Höhe 40, r = 12, aktiv = weiße Fläche + 4 px Salbei-Leiste links) |
| `MuiDrawer` (temporär, Mobile „Mehr“) | Bottom-Sheet: r = 34 oben, Griff 36 × 4, Glas `elevated` |
| `MuiFab` | Squircle r = 22, 58–64 px, Highlight-Verlauf, weißes Icon |
| `MuiDivider` | `border.divider` |
| `MuiTypography` | `h1–h4` = Instrument Serif 400; `h5/h6` = Nunito Sans 800/700; `overline` = Eyebrow 11/800/+0,14em |

---

## 2. Atome (neu bzw. erweitert) – `src/components/atoms/`

| Atom | Props | Notizen |
|---|---|---|
| `AtelierScene` | – | Genau 1× in `AppShell` und `WallPage`. Rendert `.fh-scene` mit 4 Waschflächen, `scene-lines.svg` (inline, `currentColor`) und Grain. `aria-hidden`. Bei Nicht-Atelier-Preset: `null`. |
| `GlassSurface` | `as`, `variant: 'card' \| 'shell' \| 'inset'`, `padding` | Basis jeder Karte. `inset` = innere Weißfläche ohne Blur. |
| `HighlightSurface` | `as` | Tiefgrüne Fläche (`.fh-highlight`). Max. 1× pro View. |
| `Doodle` | `name: 'squiggle' \| 'circle' \| 'sprig' \| 'sun' \| 'star' \| 'arrow'`, `color`, `draw?: boolean`, `className` | SVG aus `assets/doodles`, `aria-hidden`, `focusable=false`; `draw` animiert einmal (siehe 04). |
| `HandText` | `as` | Caveat 600, Farbe `text.hand`. |
| `Eyebrow` | `children`, `live?` | 11/800/+14 % Großbuchstaben; `live` = pulsierender Butter-Punkt. |
| `MemberAvatar` (erweitern) | `name`, `color`, `size: 20 \| 24 \| 32 \| 44 \| 56`, `decorative?` | BG = `avatar`-Ton der zugeordneten Atelier-Farbe (`resolveMemberColor(color)`), Kürzel weiß 700, 2 px Papier-Ring. `decorative` → `aria-hidden` (wenn der Name daneben steht), sonst `aria-label={name}`. Bestehende `getInitials` bleibt. |
| `AvatarStack` | `members`, `max=4` | Überlappung −8 px, Rest als „+2“. |
| `ProgressRing` | `value 0–100`, `color`, `size`, `children` | conic-gradient + Maske (wie Mockup), `role="img"` + `aria-label="Paul: 3 von 4 erledigt"`. |
| `ProgressBar` | `value`, `tone` | wraps `LinearProgress`. |
| `StatusChip` | `tone: 'neutral' \| 'star' \| 'warn' \| 'ok'`, `icon?` | wraps `Chip`. |
| `CountBadge` | `count` | Pill in Navigation. |
| `LogoMark`, `Wordmark` | `size` | aus `assets/logo-mark.svg`; Wordmark = Text, kein Bild. |

## 3. Moleküle – `src/components/molecules/`

| Molekül | Ersetzt / nutzt | Anatomie |
|---|---|---|
| `DashboardCard` (umbauen) | bestehend | `GlassSurface` + `CardHeader` (Icon-Kachel 30 × 30 r = 10 · Titel 15/700 · optionales Meta-Chip · Spacer · Link „Alle ›“). **Die Prop `accent` wird ignoriert** (keine bunten Ränder mehr). Slots: `children`, `footer`. |
| `CardHeader` | neu | siehe oben |
| `PageHeader` → `PageHeading` | bestehend | **Der eine Kopf für jede Seite.** Eyebrow (Datum/Kontext) + `h1` Instrument Serif 46 px (Mobile 30, bis 380 px Breite 26) + handschriftlicher Teil mit Kringel. Rechts `actions`, dann `HeadActions` (Glocke, ⋯). `toolbar` für breite Werkzeuge (Ansicht, Woche, Filter): ab 1600 px neben dem Titel, sonst eigene Zeile darunter. `back` für Unterseiten. `menuActions` für seltene Aktionen: am Handy in ⋯, sonst als Knöpfe. Am Handy steht höchstens ein runder Knopf neben Glocke und ⋯. |
| `BackBar` | neu | Zurück links, `HeadActions` rechts. Für geöffnete Einträge mit eigenem Titel (Film, Hilfethema, Schaltkasten-Feld). |
| `TaskRow` | in Aufgaben, Haushalt, Routinen, Dashboard | Seite `/tasks`: laut **`specs/12-aufgaben.md`** (Kästchen 28, Zeile min. 64, Avatar rechts). Sonst: Check · Titel · rechts Chips (Punkte, Fällig, überfällig) · Avatar. Höhe 41 (Desktop) / 56 (Mobile) / 60 (Wand). Erledigt: durchgestrichen `text.disabled`. |
| `EventRow` | Mobile/Wand-Agenda, Kalender-Listen | Zeit (tnum, 700) · Farbstrich 4 px in Familienfarbe · Titel/Untertitel · Avatar. |
| `EventChip` | Tagesband, Wochen-/Timeline-Kalender | Typen: `normal`, `soft` (Hintergrundtermin ≥ 3 h, schraffiert + gestrichelt), `past` (55 % Deckkraft), `hot` (urgent-Verlauf, weißer Text). |
| `NowIndicator` | Tagesband, Kalender | 2 px Linie `--fh-now` + Pill „Jetzt 15:42“, aktualisiert alle 30 s. |
| `StickyNote` | Pinnwand überall | Maße, Varianten (`regular`/`compact`/`flat`) und Farben laut **`specs/10-pinnwand.md`** (Caveat 21 px, Drehung ±1,2° fest pro `id`, Klebestreifen bzw. Pin, Autor + relative Zeit). |
| `ShoppingItem` | Einkauf | Seite `/shopping`: `ShoppingItemRow` laut **`specs/11-einkauf.md`** (Kreis 26, Klickfläche 44). Dashboard-Karte und Wand: kompakt, runde Checkbox 19 px · Name · Menge klein `text.tertiary`. |
| `QuickAddField` | Einkauf (Seite: `specs/11` §3), Listen | Glas-Input mit `+`-Icon in Primär; Mikrofon-Knopf **nur**, wenn `SpeechRecognition` verfügbar ist. |
| `MealWeekStrip` | Essensplan, Dashboard | 7 Kacheln (Wochentag 11/800 + Gericht 10,5/700); heute = Salbei-Verlauf; leer = „+“ (öffnet `MealPlanDialog` für den Tag). |
| `NavItem` | `AppNavigation` | Icon 19 · Label 14/600 · `CountBadge`; aktiv = weiße Fläche + Salbei-Leiste; `aria-current="page"`. |
| `EmptyState`, `ErrorState`, `LoadingState` | `EmptyStateCard` ersetzen/erweitern | siehe Board (Doodle sprig, Rückfrage-Button, Skeleton-Zeilen). Jede Karte nutzt diese 3 Zustände – **kein Spinner mitten in Karten**. |
| `WeatherChip` | `WallWeather` | Pill: Icon in `dove-700` · Temperatur 16/800 · Text. Nur sichtbar, wenn `weatherEnabled` und Daten vorhanden sind. |

## 4. Organismen – Shell

| Organismus | Bestand | Atelier |
|---|---|---|
| `AppSidebar` | `AppNavigation` im `Drawer` (264 px) | Schwebende Glas-Shell **288 px**, 28 px Abstand zum Rand, r = 34. Oben `LogoMark` 44 + Wordmark + Unterzeile; Suche (Glas-Input, „Suchen oder fragen …“, `Strg K`-Kbd – **nur anzeigen, wenn eine Suche existiert**, sonst weglassen); Gruppen (siehe §5); unten Profil-Kachel (Avatar, Name, Rolle, `···` öffnet `ProfileMenu`: Meine Einstellungen, Familienboard einrichten, Hilfe, Administration, Abmelden). |
| `HeadActions` (vorher `AppTopBar`) | `AppHeader` **gelöscht** | **Keine eigene Leiste, auf keiner Seite.** Jede Seite für Erwachsene beginnt mit `PageHeading`; darin ganz rechts `ReminderCenter` (Glocke mit Badge) und ⋯ (`ProfileMenu`, ab 1200 px nur in der Seitenleiste). Beide sitzen auf jeder Seite an derselben Stelle. `AppShell` reicht sie über `HeadActionsSlot` hinein, Seiten bauen sie nie selbst ein. Seitenaktionen stehen im selben ⋯-Menü über dem Profil. Ausnahmen sind nur Vollbild-Ansichten mit eigenem Zurück: Album, Kinoabend, Abstimmung, Wandmodus. |
| `AppTabBar` | `AppBottomNavigation` | Schwebende Glas-Leiste r = 28, Höhe 72, 12 px vom Rand + Safe-Area: **Heute · Kalender · [+] · Aufgaben · Mehr**. `+` = `MuiFab` (Highlight) → `QuickCreateSheet`. „Mehr“ → Bottom-Sheet mit allen übrigen Navigationspunkten (gruppiert, rollen-gefiltert). **Verbindlich auf jeder Seite und auch im Querformat: zwei Ziele links, Plus genau in der Mitte, zwei rechts.** Neue Bereiche kommen unter „Mehr“, nie in die Leiste. Einige Referenzbilder ab 104 zeigen noch einen fünften Punkt „Tafel“; es gilt diese Zeile. |
| `QuickCreateSheet` | neu | Optionen: Termin, Aufgabe, Einkaufsartikel, Notiz, Mahlzeit. Jede Option öffnet den **bestehenden** Dialog des Moduls (`EventDialog`, Aufgaben-Dialog, `FamilyNoteDialog`, `MealPlanDialog`, Einkauf-Quick-Add). Rechte wie bisher (nicht erlaubte Optionen ausblenden). Desktop: dieselben Optionen als Menü am Button „Neuer Eintrag“. |
| `AppRail` | neu (Tablet/Touch) | 104 px Glas-Rail r = 34: Logo · Heute · Kalender · Aufgaben · Essen · Einkauf · Pinnwand · Schätze · … Mehr. Aktiv = weiße Kachel. Icons 26, Labels 12/700. |

## 5. Navigation (Daten)

`src/app/navigation.tsx` bekommt zusätzlich `group` und `tab`:

| group | Einträge (Reihenfolge) |
|---|---|
| `home` „Zuhause“ | Übersicht, Wandmodus, Kalender, Erinnerungen |
| `organize` „Organisieren“ | Aufgaben, Einkauf, Listen, Essensplan, Pinnwand |
| `family` „Familie“ | Schule, Haushalt, Familienziele, Schätze, Familie, Hilfe, Administration (`roles: ['ADMIN']` bleibt!) |

- `tab: true` steht bei Übersicht (Label mobil „Heute“), Kalender und Aufgaben. Alles andere erscheint unter „Mehr“.
- **Zähler** (`CountBadge`):
  - Kalender = Termine heute
  - Aufgaben = offene, heute fällige Aufgaben des Nutzers
  - Einkauf = offene Artikel
  - Schule = Einträge mit Frist ≤ 3 Tage

  Alle Zähler kommen aus den **bestehenden** Query-Hooks (React-Query-Cache, kein Extra-Request nötig, `staleTime` bleibt). Bei 0: kein Badge.

## 6. Dashboard (Übersicht) – Widgets & Datenquellen

Layout siehe `03`. Die **Kartenauswahl und -reihenfolge aus den Profileinstellungen (`dashboardCards`) bleibt maßgeblich.**

| Widget (Referenz) | Karten-ID | Datenquelle (bestehend) | Regeln |
|---|---|---|---|
| **Heute im Haus** (Tagesband) – `DayBandCard` | `TODAY` | `useCalendarEvents(heute)`, `useFamilyMembers` | Eine Spur pro aktivem Mitglied (Reihenfolge wie Familie). Termine ohne Teilnehmer → oberste Spur „Alle“. Mehrere Teilnehmer → Chip in jeder Spur. Zeitachse 7–21 Uhr, erweitert sich auf frühesten Start bzw. spätestes Ende. Typen: Dauer ≥ 3 h → `soft`; beendet → `past`; läuft oder startet in ≤ 30 min → `hot`. Ganztägige Termine → Chips in der Fußzeile. Fußzeile zusätzlich nur **ableitbare** Hinweise (z. B. „Ruhiger Abend ab 19:00“, wenn nach 19 Uhr nichts ansteht). Segment **Tag/Woche**: Woche = gleiche Spuren, X-Achse Mo–So, Termine als Punkte/Kurz-Chips. Klick auf Termin → bestehender `EventDialog` (ansehen/bearbeiten nach Rechten). Header-Meta: „9 Termine, 5 Personen“. |
| **Als Nächstes** – `NextUpCard` | (gehört zu `TODAY`, steht rechts daneben) | dieselben Events | Nächster nicht-ganztägiger, noch nicht beendeter Termin; wenn heute keiner mehr ansteht → erster von morgen („Morgen, 8:00“). Countdown: < 60 min „18 Minuten“, < 6 h „2 Std 10 Min“, sonst „um 19:30“. Titel, Zeit, Ort, `AvatarStack` der Teilnehmer, „Danach: 16:30 Klavier · Lina“. Buttons: **Route** nur bei vorhandenem Ort → `https://www.google.com/maps/search/?api=1&query=<encoded>` (`target=_blank`, `rel="noopener noreferrer"`); zweiter Button „Details“ (öffnet EventDialog). **„Mitnehmen“-Chips und „Unterwegs“ nur, wenn das Datenmodell das hergibt – sonst ausblenden** (kein Fake). Leerzustand: „Heute steht nichts mehr an“ + Doodle sun. |
| Aufgaben & Routinen – `TasksRoutinesCard` | `TASKS` | `useTasks`, Routinen-Hooks (`RoutineRunCard`-Daten) | Oben je Kind ein `ProgressRing` (heute erledigt/gesamt), max. 3, sonst scrollbar. Liste: 4 Einträge – überfällig zuerst, dann nach Fälligkeit; erledigte von heute zuletzt. Chips: Punkte (+5 ★), Frist („bis 18:00“), „überfällig“/„morgen früh“ (warn). Abhaken = **bestehende Mutation**; die Rechte (wer darf wessen Aufgabe abhaken) bleiben unverändert. Danach Toast „Erledigt · +5 ★ für Paul“ mit Rückgängig, wenn die API das Zurücksetzen erlaubt. |
| Heute essen wir – `MealTodayCard` | `MEALS` | `useMealPlanner(Woche)` | Nächste Mahlzeit von heute (bis 14 Uhr Mittag, sonst Abend). Illustration: Schale (CSS, Farbe neutral) oder Rezeptfoto, falls vorhanden. „Kocht: Jonas · 35 Min“ nur mit Daten. „Alle Zutaten da“ nur, wenn ableitbar (z. B. alle Rezeptzutaten im Einkauf erledigt), sonst weglassen. Unten `MealWeekStrip`. |
| Einkauf – `ShoppingCard` | `SHOPPING` | `useShoppingLists` | Meta-Chip „9 offen · <Listenname>“. 2 Spalten, max. 7 Artikel + „+N weitere“. Abhaken und `QuickAddField` = bestehende Mutationen. |
| Schule – `SchoolCard` | `SCHOOL` | `useSchoolBoard` | Je Kind: Avatar, Name · Klasse, nächste Abgaben/Tests als Chips (≤ 2 Tage = warn), Stundenplan von morgen als Kürzel-Kacheln (Fächer mit Eintrag in `dove`). Kita-Kinder: nächster Hinweis als Text. |
| Pinnwand – `PinboardCard` | `NOTES` | `useFamilyNotes` | Die 2 neuesten sichtbaren Notizen als `StickyNote`. `StickyNote` `compact`, Farbe über `notePaper(note.color)` (`specs/10` §2). „Neuer Zettel +“ öffnet `NoteComposer`. |
| Familienziel – `GoalCard` | `GOALS` | `useFamilyGoals` | Aktives Ziel: Prozent (Instrument Serif 40), Titel, `ProgressBar`, Meilensteine (falls vorhanden), Beitragende (`AvatarStack`) + Sterne gesamt (+Woche, falls ableitbar). Chip „auf Kurs“ nur mit Datenbasis. |
| Schatzkiste – `RewardsCard` | `REWARDS` | `useRewards` | Rangliste der Kinder: Avatar · Name · Balken (relativ zur nächsten Belohnung oder zum Maximum) · ★ Punkte. Hinweis: „Paul fehlen 8 ★ bis ‚Kinoabend‘“ = günstigste noch nicht erreichbare Belohnung. Eigener Kontostand bleibt sichtbar, wenn der Nutzer selbst Punkte hat. |
| Erinnerungen – `MemoriesCard` | **neu `MEMORIES`** | Memories-API/Hooks (`MemoryEventCard`-Daten) | „Heute vor einem Jahr“ (Ereignis mit gleichem Tag ±3 Tage in Vorjahren), sonst das neueste Album. 1 großes + 2 kleine Thumbnails (Thumbnail-URLs, `loading="lazy"`, `alt` = Albumtitel). Klick → `/memories/:eventId`. Rechte und Freigaben bleiben unverändert. |
| Familienradar | `REMINDERS` | `useReminders` | **Keine eigene große Karte mehr.** Dringende Hinweise erscheinen als schmale Glas-Leiste unter dem Header (max. 2, „Alle anzeigen“ → `ReminderCenter`). Ist nichts dringend, wird nichts angezeigt. |
| Familie | `FAMILY` | `useFamilyMembers` | Standard-Karte im Raster: Avatare (44) + Name + Rolle. |
| Haushalt | `HOUSEHOLD` | `useHouseholdBoard` | Wie Aufgaben-Karte (TaskRow), Kategorie-Icon links. |
| Wandmodus | `WALL_MODE` | – | Atelier rendert **keine** Karte (Button sitzt im Header). Die ID bleibt gültig. |
| Systemstatus | `ADMIN_SETUP` | wie bisher | Nur Admin und nur bei unvollständiger Einrichtung: schmale Hinweisleiste unter dem Header. |

**Neue Karten-IDs:**
- Dashboard: `MEMORIES`
- Wand: `MEALS`, `SHOPPING`

Ergänzen in `profilePreferences.ts` (Typen + Optionen).

**Vorher prüfen:** Validiert die PHP-API `dashboardCards`/`wallCards` gegen eine Whitelist? Dann dort ergänzen (rückwärtskompatibel).

Bereits gespeicherte Präferenzen ohne die neuen IDs bekommen die neuen Karten **nicht** automatisch; sie sind im Personalisierungs-Dialog zuschaltbar. Neue Profile/Standard enthalten sie.

## 7. Wandmodus (`/wall`) – Referenz `02` (hell) & `05` (Nacht)

| Bereich | Bestand | Atelier |
|---|---|---|
| Kopf | `WallHeader`, `WallWeather` | Uhrzeit Instrument Serif 72 · Datum 30/800 + Unterzeile (z. B. „Noch 15 Tage bis Heiligabend“ – nur aus echten Kalender-/Feiertagsdaten, sonst Wochentag-Satz) · `Doodle sprig` + `sun` · `WeatherChip` · `AvatarStack` aller · Mond-Knopf (Nachtmodus jetzt / Override, nutzt bestehende `nightOverrideUntil`-Logik). |
| Linke Spalte | `WallEvents` | Liste „Heute · 5 Termine“ mit `EventRow` (Wand-Größe), `NowIndicator`, aktueller/naher Termin als **Highlight**-Kachel („U9 für Ida · in 18 Min · mit Miriam“). |
| Mitte | `WallTasks` + `WallFamily` | „Wer macht was?“ + Chip „6 von 11 geschafft“. Je Kind eine Spalte: Ring-Avatar 120 px, Name, ★ Sterne, Aufgaben-Kacheln (60 px hoch, Touch-Check 30 px, Punkte). Abhaken direkt an der Wand = bestehende Mutation + Bestätigungs-Toast; dabei gelten die Rechte des angemeldeten Wand-Profils. |
| Rechte Spalte | – / `WallNotes` | Essen heute (`MEALS`), Einkauf (`SHOPPING`, 5 Artikel), Zettel (`NOTES`). Sind weitere Karten aktiv (`GOALS`, `SCHOOL`, `REMINDERS`, `FAMILY`), rotiert der untere Platz alle 20 s mit Punkten zur manuellen Wahl. Bei reduced motion: kein Auto-Wechsel, nur Punkte. |
| Rail | – | `AppRail` (Touch-Navigation in die App). `IdleWallReturnButton`-Logik bleibt. |
| Nacht: Ruhe | `WallNightMode` | Nachtplan aktiv → **nur die Nachtuhr** (dunkel, Uhr groß in Instrument Serif, Ziffern ohne Überlappung, Datum, „Tagesansicht ab …“, Knöpfe). Zeitplan-Logik bleibt 1:1. |
| Nacht: angetippt | `WallPage` | „Tagesansicht für 30 Minuten“ während des Nachtplans → **gedimmte Tafel wie Referenz `05`**, nie das helle Schema: Scheme `night`, Glas aus, Flächen gedimmt, Doodles 50 %. Gilt unabhängig vom gewählten Farbschema. Nach 30 Minuten oder per Mond-Knopf zurück zur Nachtuhr. Override-Logik bleibt 1:1. Außerhalb des Nachtplans gilt das gewählte Farbschema. |
| Wake-Lock, Erinnerungston, Ruhezeiten | Hooks | unverändert |

## 8. Alle übrigen Seiten (keine eigene Referenz – Seitenvorlage)

Jede Seite = `PageHeader` (Eyebrow + Display-Titel + Aktionen) + Raster aus `GlassSurface`-Karten (Abstand 22). Die vorhandenen Feature-Komponenten werden **umgestylt, nicht neu geschrieben**:

| Seite | Wichtigste Anpassungen |
|---|---|
| Kalender (`DayCalendar`, `WeekCalendar`, `FiveDayCalendar`, `TimelineCalendar`, `MonthCalendar`, `EventCard`, `EventDialog`, Filter) | **Eigene Spec `specs/13-kalender.md` (Vorrang).** Kurzfassung: Raster-Linien `--fh-track`; Termine = `EventChip` (Familienfarbe, Typ-Regeln wie Tagesband); `NowIndicator`; Filter = Segment + Mitglieder-Chips (wie Mobile-Filterchips); Monatszellen Glas-inset. |
| Aufgaben & Routinen | **Ersetzt durch `specs/12-aufgaben.md`** (Tageszeiten, Routinen-Karten, Personen-Filter, Sterne, Bestätigen, Rechte). Gilt vorrangig. |
| Haushalt | **Ersetzt durch `specs/15-haushalt.md`** (Haus mit 6 Zimmern, Liste, Verteilung, Rechte). Gilt vorrangig. |
| Einkauf | **Ersetzt durch `specs/11-einkauf.md`** (Listen-Reiter, Quick-Add, Bereiche, Im Wagen, Rechte). Gilt vorrangig. |
| Listen | **Ersetzt durch `specs/19-listen.md`** (Regal, Heft, Personen-Filter, Nochmal benutzen). Gilt vorrangig. |
| Essensplan / Rezepte | **Ersetzt durch `specs/09-essensplan.md`** (Wochentisch, Heute, Woche im Blick, Regal). Gilt vorrangig. |
| Pinnwand | **Ersetzt durch `specs/10-pinnwand.md`** (Zettelwand, Filter, Formular, Rechte). Gilt vorrangig. |
| Schule | **Eigene Spec `specs/14-schule.md` (Vorrang).** Kurzfassung: Stundenplan-Raster mit Fach-Kürzeln (wie Board), `SchoolItemCard` mit Frist-Chips. |
| Familienziele / Schätze | **Ersetzt durch `specs/16-ziele-schaetze.md`** (Weg, Sternengläser, Wunschregal; keine Ranglisten). Gilt vorrangig. |
| Erinnerungen | **Ersetzt durch `specs/17-erinnerungen.md`** (Fotostapel, Album, Vollbild, Teilen). Gilt vorrangig. Offen bleibt nur: Freigabe-Seiten (`/share`, `/album-share`) bekommen Szene + Logo, aber keine App-Navigation. |
| Familie, Einstellungen | **Ersetzt durch `specs/18-familie-einstellungen.md`** (Familienbild, Person, Geräte, eigene Seite `/settings`). Gilt vorrangig. |
| Hilfe, Admin | **Ersetzt durch `specs/20-hilfe-administration.md`** (Faltblatt, Schaltkasten mit Lampen). Gilt vorrangig. Server unverändert. |
| Setup, Join, Share | **Ersetzt durch `specs/21-haustuer.md`** (Haus, Schlüssel, Post). Gilt vorrangig. Server unverändert. Login: `specs/08-login.md`. |
| 404 | **Ersetzt durch `specs/21-haustuer.md`** (Wegweiser). |
