# 10 · Pinnwand „Zettelwand“

Freigegeben vom Product Owner am 12.12.2026.

**Verbindliche Bilder:**
- `reference/15-pinnwand-desktop-1920x1080.webp` – hell, als Jonas (Admin), Formular „Neuer Zettel“ offen
- `reference/16-pinnwand-mobile-390x844.webp` – hell
- `reference/17-pinnwand-desktop-abend-1920x1080.webp` – Abendmodus, als Paul (Kind), Menü am eigenen Zettel offen
- `reference/18-pinnwand-mobile-abend-390x844.webp` – Abendmodus
- `reference/19-pinnwand-zustaende.webp` – Leer, Filter leer, Laden/Fehler, Bearbeiten, Abnehmen, Rückgängig, Rechte, 4 × Mobile
- `reference/20-pinnwand-masse.webp` – **Maßreferenz** (Raster, Zettel-Anatomie, Breakpoints, Mobile)

**Mockup-Quellen:** `mockups-source/pinnwand.html` (`?theme=dark&as=paul`), `pinnwand-mobile.html` (`?state=sheet|detail|empty`, `&as=paul`, `&theme=dark`), `pinnwand-board.html`, `pinnwand-masse.html`, gemeinsam `pinnwand.css` + `pinnwand.js`. Werte ablesen, Code nicht kopieren.
**Route:** `/notes` · Feature-Ordner `src/features/notes/`.

## 1. Was bleibt (nicht anfassen)

- **Daten und API:** `familyNoteApi.ts`, `useFamilyNotes.ts`, `types/familyNote.ts`, die Datenbank und alle Endpunkte bleiben unverändert. Gespeichert werden weiter `icon` (8 Emojis) und `color` (6 Hex-Werte) aus `noteOptions.ts`.
- **Reihenfolge:** wie die API liefert (wichtig zuerst, dann nach Ablaufdatum, dann neueste). Das Frontend sortiert nicht um.
- **Ablauf:** Abgelaufene Zettel liefert die API nicht mehr. Daran ändert sich nichts.
- **Rechte (Server prüft schon):** Alle angemeldeten Mitglieder dürfen ansehen und anpinnen. Bearbeiten und Abnehmen dürfen `ADMIN`, `PARENT` und der Ersteller (`createdBy.id`). Die Funktion `canManage(note)` aus `FamilyNotesPage` bleibt die einzige Quelle.
- **Limits:** Titel 2–80, Text 2–800 Zeichen, Ablaufdatum ≥ heute.

## 2. Farben und Arten (nur Anzeige)

Die gespeicherten Werte bleiben. Eine Funktion `notePaper(color)` übersetzt sie in Atelier-Papier.

| Gespeichert | Papier | Hell p1 → p2 | Abend p1 → p2 | Nacht p1 → p2 | Akzent hell / dunkel |
|---|---|---|---|---|---|
| `#CB8B33` | Butter | `note.butter` | `note.butter` | `note.butter` | `#876822` / `#e7c98a` |
| `#D6855F` | Ton | `note.rose` | `note.rose` | `note.rose` | `#a05d3a` / `#e2a98c` |
| `#C85C5C` | Rose | **neu** `#f8e3e1 → #edc7c4` | **neu** `#4a3033 → #3e282b` | **neu** `#3a2629 → #332124` | `#a84848` / `#eeb3b3` |
| `#4F8A62` | Salbei | `note.sage` | `note.sage` | `note.sage` | `#53765f` / `#a9cdb4` |
| `#5B7DB1` | Taube | `note.dove` | `note.dove` | `note.dove` | `#56718c` / `#b0c3d8` |
| `#9B6BB1` | Pflaume | **neu** `#efe6f1 → #dccde2` | **neu** `#3d3344 → #332a3a` | **neu** `#2f2836 → #29222f` | `#856191` / `#c7aed0` |

- Die zwei neuen Papiere werden als `note.plum` und `note.blush` in `tokens/atelier.tokens.json` (light/dark/night) und als `--fh-note-*` ergänzt. Sie sind aus `member.palette` (plum, rose) abgeleitet. Die Akzente sind die `member.palette`-Werte `text` (hell) und `night` (dunkel).
- Unbekannte Farbwerte fallen auf Butter zurück.
- **Kein Hex in Komponenten:** Die Tabelle lebt im Theme (`theme.palette.note`), Komponenten lesen nur über `notePaper()`.

**Arten (= gespeichertes Symbol):** 📌 Hinweis · 💬 Nachricht · ❤️ Liebe Grüße · 💡 Idee · 🏫 Schule · 🛒 Einkauf · 🎉 Feier · 🏠 Zuhause. Die Bezeichnungen stehen in `noteOptions.ts` neben den Emojis.

## 3. Aufbau

| Gerät | Aufbau |
|---|---|
| **Desktop ≥ 1200** | Kopf → Filterleiste → Glas-Board mit Zettel-Raster. „Zettel anpinnen“ und „Bearbeiten“ öffnen ein **Panel rechts** (392 px ab 1600, sonst 360). Das Board verliert dabei eine Spalte. |
| **Tablet 600–1199** | Kopf → Filterleiste (wischbar) → Raster mit 3 bzw. 2 Spalten. Neu/Bearbeiten als zentrierter **Dialog**. ⋯ immer sichtbar. |
| **Mobile < 600** | Kopf → Filter-Chips (wischbar) → 2 Spalten **kompakte Zettel**. Plus in der Tab-Leiste = neuer Zettel (**Bottom-Sheet**). Antippen eines Zettels öffnet das **Detail-Sheet** mit Aktionen. |

Alle Maße: `reference/20-pinnwand-masse.webp`.

## 4. Elemente im Detail

### Kopf
- **Eyebrow:** `Pinnwand · {n} Zettel · {k} wichtig` (ohne wichtige: `Pinnwand · {n} Zettel`).
- **Titel:** Desktop „Was soll heute *niemand vergessen?*“, Mobile „Nicht *vergessen!*“. Kursiver Teil in Caveat, Ton-Farbe, mit Unterstreichungs-Doodle.
- **Aktion rechts:** Primär-Knopf mit Pin-Symbol „Zettel anpinnen“ (für alle Rollen). Mobile: Filter-Knopf 44 × 44 statt Text.

### Filterleiste
- Chips 38 hoch (Mobile 36): „Alle {n}“, „Wichtig {k}“ (Pin, Ton-Schrift), danach nur Arten mit mindestens einem Zettel, mit Anzahl. Ein Chip aktiv (Salbei 700, Schrift hell).
- Rechts „Von“ + Avatare der Mitglieder mit Zetteln (30 px). Antippen filtert nach Autor, nicht gewählte werden auf 35 % gedimmt. Kombination Art + Autor ist erlaubt.
- Filter ist nur Anzeige (clientseitig), merkt sich die Auswahl in der URL (`?art=schule&von=miriam`).

### Zettel (`StickyNote`, ersetzt `FamilyNoteCard`)
- **Papier** mit Verlauf 160° p1 → p2, Radius 16, Schatten `shadow.note`. Feste Neigung pro `id` aus −1,2° … +1,2° (nicht zufällig pro Render).
- **Oben:** Klebestreifen 54 × 18 (weiß 55 %, −3°). Wichtige Zettel haben statt Streifen einen **Pin** (18 px, Ton-Verlauf) und das Badge „Wichtig“.
- **Kopfzeile 32 hoch:** Symbol-Kreis 32 (weiß 55 %, Emoji 17), Art als Eyebrow in Akzentfarbe, ggf. „Wichtig“, rechts ⋯ (nur wenn `canManage`).
- **Titel** Nunito Sans 16,5/800, max. 2 Zeilen. **Text** Caveat 21/600/1.15, max. 6 Zeilen. Längerer Text endet mit „Ganzen Zettel lesen“ (klappt den Zettel auf, `aria-expanded`).
- **Fuß** (gestrichelte Linie): Avatar 24 in Familienfarbe, Name 12,5/700, darunter Zeit 12/600. Rechts optional Ablauf-Chip „bis Do“ bzw. „läuft heute ab“ (`chip.warn`).
- **Zeit:** `< 1 h` „vor 12 Min.“ · heute „heute 07:12“ · gestern „gestern 19:40“ · diese Woche „Mo 18:20“ · älter „3. Dez.“. Ist `updatedAt` später als `createdAt`, folgt „· bearbeitet“. Volles Datum im `title` und für Screenreader.
- **Hover/Fokus (Desktop):** Drehung 0°, 3 px hoch, Ring 2 px in Akzentfarbe, ⋯ voll sichtbar (sonst 45 %).
- **⋯-Menü:** Glas-Popover 190 breit, Einträge 40 hoch: „Bearbeiten“, „Abnehmen“ (Fehler-Rot).
- **Kompakt (Mobile, Dashboard-Widget):** Padding 16/12/10, Radius 14, Symbol 26, Titel 14,5, Text 19 / max. 4 Zeilen, Avatar 22, Meta 13; ohne ⋯, ohne „Wichtig“-Badge (Pin bleibt) und ohne Ablauf-Chip.

### Raster
- Masonry mit festen Spalten, **zeilenweise befüllt** (Zettel 1 → Spalte 1, 2 → Spalte 2 …), damit die wichtigen Zettel oben links stehen und die Lesereihenfolge erhalten bleibt. Spaltenabstand 24, Zeilenabstand 26 (Mobile 12 / 18).
- Spaltenzahl siehe `reference/20` (M3). Kein CSS-`columns` (würde spaltenweise sortieren).

### Formular „Neuer Zettel“ / „Zettel bearbeiten“ (`NoteComposer`, ersetzt `FamilyNoteDialog`)
- Gleicher Inhalt in drei Hüllen: Panel (Desktop), Dialog (Tablet), Bottom-Sheet (Mobile).
- **Kopf:** Eyebrow „Sehen alle in der Familie“ (Bearbeiten: „Von Miriam · heute 07:12“), Titel Instrument Serif 30, Schließen 36 × 36.
- **Live-Zettel:** Das Eingabefeld *ist* der Zettel in der gewählten Farbe und Art. Titel-Feld 16,5/800 mit Zähler `x/80`, Text-Feld in Caveat 21 mit Zähler `x/800`. Fokus = 1,5 px Rand in Akzentfarbe. Unsichtbare Labels „Titel“ und „Nachricht“.
- **Art:** 4 × 2 Kacheln (Emoji 18 + Bezeichnung), `radiogroup`. Gewählt = weiß mit 2 px Salbei-Ring.
- **Farbe:** 6 runde Papier-Muster 40 px, `radiogroup`, gewählt mit Häkchen und Ring in Akzentfarbe. Name hinter dem Label („Farbe · Butter“).
- **Wichtig:** Zeile mit Pin-Symbol, „Wichtig – Ganz oben anpinnen“, Schalter rechts.
- **Sichtbar bis:** Segment „Immer · Morgen · Sonntag · Datum …“. „Datum …“ öffnet den Datumswähler und zeigt danach das Datum („Do 10.12.“).
- **Fuß:** Bearbeiten links „Abnehmen“ (Text-Knopf rot); rechts „Abbrechen“ und Primär „Anpinnen“ bzw. „Speichern“. Primär ist aus, solange Titel oder Text < 2 Zeichen. Mobile: zwei Knöpfe je 50 %, 48 hoch.
- **Speichern:** Panel schließt, der neue Zettel „landet“ an seiner Stelle (Skalierung 0,96 → 1, 240 ms). Fehler erscheinen als Hinweis über dem Live-Zettel, Eingaben bleiben.
- **Vorbefüllen:** Die Ideen-Chips im Leerzustand öffnen das Formular mit Art und Titel.

### Abnehmen (löschen)
- Dialog „Zettel abnehmen?“ mit dem Zettel als Vorschau, Text „„{Titel}“ verschwindet für alle von der Pinnwand.“, Knöpfe „Behalten“ und „Abnehmen“ (Dringend-Verlauf).
- Danach Toast 5 s: „„{Titel}“ abgenommen“ + **Rückgängig** mit Countdown-Ring. Der DELETE-Aufruf wird erst nach Ablauf gesendet (vorher nur aus dem Cache ausgeblendet). Bei Rückgängig wird nichts gesendet.

### Mobile-Details
- **Detail-Sheet:** Zettel flach und ungekürzt (Text 23), darunter „Angepinnt heute, 07:12“ und „Sichtbar bis Donnerstag, 10. Dez.“, dann „Bearbeiten“ + „Abnehmen“ (je 50 %).
- **Ohne Recht** (Kind, fremder Zettel): statt Knöpfen der Hinweis mit Schloss „Nur {Autor} oder ein Elternteil kann diesen Zettel ändern.“.

## 5. Rechte in der Oberfläche

| Aktion | Admin | Elternteil | Kind |
|---|---|---|---|
| Pinnwand ansehen, filtern | ja | ja | ja |
| Zettel anpinnen (auch „Wichtig“) | ja | ja | ja |
| Eigenen Zettel bearbeiten / abnehmen | ja | ja | ja |
| Fremden Zettel bearbeiten / abnehmen | ja | ja | nein |

Ohne Recht gibt es **kein ⋯-Menü** (nicht nur ausgegraut). Das Detail-Sheet zeigt den Schloss-Hinweis. Antwortet der Server trotzdem 403, kommt der Toast „Du kannst nur deine eigenen Zettel ändern.“

## 6. Zustände

| Zustand | So sieht es aus |
|---|---|
| Laden | Skelett: 4–5 Zettel-Platzhalter in Glas-Grau mit verschiedenen Höhen. Kein zentraler Spinner |
| Fehler | Hinweis-Leiste „Die Pinnwand konnte nicht geladen werden.“ + [Nochmal] (`refetch`) |
| Leer | Gestrichelter Geister-Zettel „Hallo!“, Titel „Noch hängt hier nichts.“, Text, Primär „Ersten Zettel anpinnen“, 3 Ideen-Chips |
| Filter leer | Emoji der Art, „Gerade keine Zettel zu „{Art}““, Link „Alle Zettel zeigen“ |
| Langer Text | 6 Zeilen (Mobile 4), dann „Ganzen Zettel lesen“ |
| Speichern läuft | Primär-Knopf zeigt „Wird angepinnt …“, Formular gesperrt |
| Abend | Papier und Akzente laut Tabelle §2, Glas wie Referenz 04/06, Streifen weiß 14 % |
| Nacht (Wand) | Nacht-Papiere aus §2, kein Blur; die Wand-Ansicht `WallNotes` nutzt den kompakten Zettel |

## 7. Bedienung & Barrierefreiheit

- Jeder Zettel ist ein `article` mit `aria-labelledby` auf den Titel. Label der Zusammenfassung z. B. „Schule, wichtig: Turnbeutel für Paul. Von Miriam, heute 07:12. Sichtbar bis Donnerstag.“
- Das Raster ist eine Liste (`role="list"`) in API-Reihenfolge; die DOM-Reihenfolge entspricht der Lesereihenfolge (zeilenweise).
- ⋯ ist ein `button` mit `aria-haspopup="menu"` und Label „Aktionen für {Titel}“. Menü per Pfeiltasten, Esc schließt.
- Filter-Chips: `role="radiogroup"` (Art) bzw. Schalter-Gruppe (Autoren) mit `aria-pressed`.
- Panel/Dialog/Sheet: Fokus springt ins Titel-Feld, Esc schließt, Fokus kehrt zum Auslöser zurück.
- Caveat nur für den Zettel-Text, nie für Bedienelemente (Regel aus `01`). Mindestgrößen: UI-Text 12 px Desktop, 13 px Mobile; Touch-Ziele 44 × 44.
- Bewegung: Neigung ist statisch. Hover-Anhebung und „Landen“ entfallen bei `prefers-reduced-motion`.

## 8. Komponenten (je < 200 Zeilen, lesbar formatiert)

| Komponente | Ebene | Aufgabe |
|---|---|---|
| `notePaper()` + `noteKinds` | util | Farbe → Papier/Akzent, Symbol → Art-Bezeichnung |
| `formatNoteTime()` | util | relative Zeit laut §4 |
| `StickyNote` | molecule | Zettel, Varianten `regular` / `compact` / `flat` |
| `NoteActionsMenu` | molecule | ⋯ + Popover |
| `NoteFilterBar` | molecule | Art-Chips + Autoren |
| `NoteBoard` | organism | Masonry zeilenweise, Spalten je Breakpoint |
| `NoteComposer` | organism | Formular-Inhalt (Live-Zettel, Art, Farbe, Wichtig, Bis) |
| `NoteComposerPanel` / `NoteComposerSheet` | organism | Hüllen Desktop / Mobile (Tablet = MUI-Dialog) |
| `NoteDetailSheet` | organism | Mobile-Detail mit Aktionen oder Schloss-Hinweis |
| `NoteDeleteDialog` + Rückgängig-Toast | molecule | Abnehmen mit verzögertem DELETE |
| `NoteEmptyState` | molecule | Leer und Filter leer |

`FamilyNoteCard` und `FamilyNoteDialog` entfallen. `WallNotes` und das Dashboard-Widget (`02 §6`, `PinboardCard`) nutzen `StickyNote` in `compact`.

## 9. Abnahme

- [ ] Desktop 1920 × 1080 neben `reference/15` (hell, als Admin, Panel offen) und `reference/17` (Abend, als Kind); Mobile neben `16` und `18`.
- [ ] Demo-Daten wie im Mockup: 9 Zettel, 2 wichtig, alle 6 Farben, alle 8 Arten, ein Zettel „läuft heute ab“, einer „bearbeitet“.
- [ ] Anpinnen, Bearbeiten, Abnehmen + Rückgängig auf Desktop, Tablet (Dialog) und Mobile (Sheets).
- [ ] Als Kind: eigener Zettel mit ⋯, fremder Zettel ohne ⋯ und mit Schloss-Hinweis im Detail-Sheet.
- [ ] Filter nach Art, „Wichtig“ und Autor, auch kombiniert; Filter leer; URL merkt den Filter.
- [ ] Leer, Laden, Fehler, langer Text (800 Zeichen) geprüft.
- [ ] Gespeicherte Farben und Symbole unverändert in der DB; keine Hex-Farben in Komponenten (`no-raw-colors.mjs`), alle Dateien < 200 Zeilen.
- [ ] Tastatur und Screenreader laut §7; Abend und Nacht laut Tokens.
