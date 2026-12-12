# 11 · Einkauf „Marktzettel“

Freigegeben vom Product Owner am 12.12.2026, inklusive der Vorschläge E1–E6 aus Abschnitt 12.

**Verbindliche Bilder:**
- `reference/21-einkauf-desktop-1920x1080.webp` – hell, als Jonas (Admin), Quick-Add im Fokus, Zeile „Joghurt natur“ mit Hover
- `reference/22-einkauf-mobile-390x844.webp` – hell, als Jonas
- `reference/23-einkauf-desktop-abend-1920x1080.webp` – Abendmodus, als Paul (Kind), gerade abgehakt + Rückgängig
- `reference/24-einkauf-mobile-abend-390x844.webp` – Abendmodus, als Paul
- `reference/25-einkauf-zustaende.webp` – Leer, fehlende Berechtigung, alles erledigt, Laden/Fehler, Bearbeiten, lange Texte, Toasts, Neue Liste, Liste löschen, Rechte, 4 × Mobile-Sheets
- `reference/26-einkauf-masse.webp` – **Maßreferenz** (Raster, Zeilen-Anatomie, Breakpoints, Mobile, Schrift)

**Mockup-Quellen:** `mockups-source/einkauf.html` (`?theme=dark&as=paul`), `einkauf-mobile.html` (`?state=add|edit|list|empty|toast`, `&as=paul`, `&theme=dark`), `einkauf-board.html`, `einkauf-masse.html`, gemeinsam `einkauf.css` + `einkauf.js`. Werte ablesen, Code nicht kopieren.
**Route:** `/shopping` · Feature-Ordner `src/features/shopping/`.

## 0. Was bleibt (nicht anfassen)

- **Daten und API:** `shoppingApi.ts`, `useShopping.ts`, `types/shopping.ts`, `constants/categories.ts`, die Datenbank und alle Endpunkte bleiben unverändert. Gespeichert werden weiter `icon` (6 Emojis) und `color` (6 Hex-Werte) einer Liste sowie die 10 Bereiche (`ShoppingCategory`).
- **Reihenfolge:** wie die API liefert (offen vor erledigt, dringend zuerst, dann Bereich, dann neueste). Offene Artikel werden wie heute nach `shoppingCategories` gruppiert. Das Frontend sortiert innerhalb eines Bereichs nicht um.
- **Limits (Server prüft):** Listenname 2–60, Artikel 1–100, Menge ≤ 30, Notiz ≤ 300 Zeichen.
- **Rechte (Server prüft):** Liste anlegen, Liste löschen und „Erledigte entfernen“ nur `ADMIN` und `PARENT` (`requireAdult`, im Frontend `canManage`). Artikel hinzufügen, bearbeiten, abhaken und löschen dürfen alle angemeldeten Mitglieder. Abgehakte Artikel kann der Server nicht bearbeiten (409).
- **Texte, die bleiben:** „Gemeinsam sammeln, im Laden schnell abhaken.“, „Die Einkaufstasche ist noch leer“, „Alles im Wagen – stark!“, „Im Wagen“, „Erledigte entfernen“, alle Fehlertexte.

## 1. Ziel und Nutzungsszenario

Einkauf ist der Zettel, den die ganze Familie füllt und eine Person im Laden abarbeitet.

- **Zuhause sammeln (Desktop, Tablet, Handy):** „Was fehlt?“ eintippen, Enter. Menge, Bereich und „Dringend“ sind optional und in derselben Zeile erreichbar. Kinder tragen genauso ein wie Eltern.
- **Im Laden abhaken (Handy, eine Hand):** große Kreise, nach Bereich sortiert wie die Gänge im Markt. Abgehakte Artikel wandern in „Im Wagen“. Ein Fehlgriff lässt sich sofort rückgängig machen.
- **Danach aufräumen (Eltern):** „Erledigte entfernen“ leert den Wagen, Listen werden angelegt oder gelöscht.

## 2. Informationsarchitektur

```
/shopping
├─ Kopf: Eyebrow „Einkauf · {Listen} Listen · {offen} offen“, Titel „Was fehlt noch?“, [Neue Liste] (Eltern)
├─ Listen-Reiter (eine Liste aktiv, Zähler = offene Artikel)
├─ Aktive Liste
│  ├─ Quick-Add (Was fehlt? · Menge · Bereich · Dringend · Hinzufügen)
│  ├─ Bereiche (nur Bereiche mit offenen Artikeln, Reihenfolge categoryMeta)
│  │  └─ Artikelzeile (Abhaken · Name · Menge · Dringend · Notiz · von … · Bearbeiten/Löschen)
│  ├─ Listen-Karte (Symbol, Name, „n fehlen noch“, Fortschritt, ⋯ → Liste löschen [Eltern])
│  └─ Im Wagen (erledigte Artikel, „Erledigte entfernen“ [Eltern] oder Hinweis [Kind])
└─ Überlagerungen: Artikel-Formular, Neue Liste, Liste löschen, Toast (Rückgängig/Fehler)
```

- Die aktive Liste merkt sich die URL (`?liste={id}`). Ohne Parameter: erste Liste (wie heute).
- Dashboard-Karte (`ShoppingCard`, `02 §6`) und Wand bleiben laut `02`. Sie nutzen dieselbe Artikelzeile in `compact`.

## 3. Desktop-Aufbau (≥ 1200)

Referenz `21` / `23`, Maße `26` (M1).

- **Raster:** Sidebar 288 · Abstand 28 · Hauptbereich mit Zeilen 92 (Kopf) / 44 (Reiter) / Rest, Abstand 22. Unten: Board `1fr` + rechte Spalte 400 (1200–1599: 340), Abstand 22.
- **Kopf:** Eyebrow, Titel Instrument Serif 46 „Was fehlt *noch?*“ (Teil in Caveat, Ton-Farbe, Doodle). Rechts Primär-Knopf „Neue Liste“ (Plus) nur für Eltern.
- **Listen-Reiter:** Pillen 44 hoch: Emoji 17 · Name 14/700 · Zähler 26 rund. Aktiv: Akzent-Soft-Fläche, 1,5 Rand Akzent-Base, Zähler weiß auf Akzent-Avatar. Zu viele Reiter: waagerecht scrollbar mit Verlauf am Rand.
- **Board (Glas):** Padding 22/26. Oben **Quick-Add** 64 hoch, Radius 22: Plus-Kachel 34 (Akzent-Soft) · Feld „Was fehlt?“ (flex, 16,5/700) · Menge 170 · Bereich 196 (Menü, Abschnitt 4) · Dringend 46 × 46 (an = urgent-Verlauf) · „Hinzufügen“ (Primär, aus bei leerem Namen). Fokus: Ring 2 in Akzent-Base. Enter fügt hinzu und lässt den Fokus im Namensfeld; Menge und Dringend werden geleert, der Bereich bleibt.
- **Bereiche:** 2 Spalten (1200–1599: 1 Spalte), Abstand 26 × 28, **zeilenweise** befüllt (Bereich 1 links, 2 rechts …), damit die Reihenfolge erhalten bleibt. Kopf 30 hoch: Emoji 18 · Name 13/800 Versalien · Anzahl.
- **Rechte Spalte:** Listen-Karte (Abschnitt 6) und darunter Glas-Karte „Im Wagen“ mit allen erledigten Artikeln, neueste oben. Fuß: Eltern „Erledigte entfernen“ (Knopf 42), Kinder Schloss-Hinweis „Ausräumen kann ein Elternteil.“. Viele erledigte Artikel: Karte scrollt innen.
- **Bearbeiten:** Text der Zeile anklicken oder Stift → die Zeile wird zum Formular (Inline, Referenz `25` B1): Name · Menge 150 · Bereich 196 · Dringend, darunter Notiz, Fuß „Löschen“ (Text-Knopf rot) · „Enter speichert · Esc bricht ab“ · Abbrechen · Speichern. Immer nur eine Zeile im Bearbeiten.

## 4. Mobile-Aufbau (< 600)

Referenz `22` / `24`, Board `25` D1–D4, Maße `26` (M4).

- Status 50 → Kopf (Eyebrow „Einkauf · {offen} offen“, Titel 30) → Listen-Reiter 40 (wischbar bis zum Rand, Eltern mit Chip „+ Liste“ am Ende) → kompakte **Listen-Karte** (Symbol 44, „9 fehlen noch“, „4 von 13 im Wagen“, Balken 8, ⋯ nur Eltern) → Bereiche in 1 Spalte → Zeile „Im Wagen {n}“ (aufklappbar, startet zu).
- **Artikelzeile kompakt:** min. 56 hoch, keine Knöpfe. **Kreis antippen = abhaken**, **Rest der Zeile antippen = Artikel-Sheet** (Bearbeiten + Löschen).
- **Quick-Add-Leiste** schwebt über der Tab-Leiste (56 hoch, 112 über Unterkante): „Was fehlt?“ antippen öffnet das Sheet „Artikel hinzufügen“ mit Fokus im Namen. Bewusst ohne eigenen Plus-Knopf, damit er nicht mit dem globalen Plus der Tab-Leiste verwechselt wird.
- **Artikel-Sheet:** Griff, Eyebrow (Listenname bzw. „Von {Name} · heute 09:20“), Titel 28, Felder 48 mit Zähler, Bereich als 10 Chips (36 hoch, `radiogroup`), Notiz, Zeile „Dringend“ mit Schalter, Fuß zwei Knöpfe je 50 % (Bearbeiten: zusätzlich „Löschen“ links).
- **Neue Liste (Eltern):** Sheet mit Name, 6 Symbolen, 6 Farben, Vorschau-Reiter, „Liste anlegen“.
- **Toast** über der Quick-Add-Leiste.
- Tab-Leiste unverändert (Einkauf liegt unter „Mehr“). Das globale Plus bleibt der `QuickCreateSheet` aus `02`.

**Tablet (600–1199):** eine Spalte: Listen-Karte quer → Quick-Add (2 Zeilen: Name + Hinzufügen / Menge · Bereich · Dringend) → Bereiche (900–1199: 2 Spalten, darunter 1) → Im Wagen. Zeilen-Knöpfe immer sichtbar (Touch). Bearbeiten und Neue Liste als zentrierter Dialog (560 breit bzw. Vollbreite − 32).

## 5. Abend- und Nachtmodus

- **Abend (`semantic.dark`):** Glas und Hintergrund wie `04`/`06`. Listen-Akzent nutzt den `night`-Wert der Palette für Rand, Balken, Kreis-Füllung und Akzent-Text; Akzent-Soft = `night` mit 14 % Deckkraft. Haken im Kreis dunkel (`action.onPrimary`). Toast wird hell (`text.primary` als Fläche, „Rückgängig“ in `accent.clayDark`). Fehlerrot `#eea79c`.
- **Nacht (`semantic.night`, Wand/Tablet nachts):** wie Abend, Hintergrund `night`, **kein Blur** (Glas = `surfaceSolid`), keine Hover-Schatten. Die Seite selbst ist kein Wand-Screen; die Wand-Karte Einkauf nutzt die kompakte Zeile mit denselben Nacht-Werten.
- Kontraste bleiben ≥ 4,5 : 1 für Text und ≥ 3 : 1 für Kreis-Rand und Knöpfe (`tools/contrast-check.mjs`).

## 6. Komponentenliste (je < 200 Zeilen, lesbar formatiert)

| Komponente | Ebene | Aufgabe | Ersetzt |
|---|---|---|---|
| `listAccent(color)` | util | gespeicherte Listenfarbe → Eintrag aus `member.palette` (Tabelle Abschnitt 9), unbekannt → Salbei | – |
| `formatCheckedTime()` | util | „14:10“ heute, „gestern 19:40“, sonst „Mo 18:20“; volles Datum im `title` | – |
| `ShoppingListTabs` | molecule | Reiter mit Zähler, `tablist`, wischbar | `ShoppingListSelector` |
| `ShoppingListCard` | molecule | Symbol, Name, offen/erledigt, Fortschritt, ⋯ (Eltern) | Farbverlauf-Kopf in `ShoppingPage` |
| `ShoppingQuickAdd` | organism | Desktop-Leiste / Tablet 2-zeilig / Mobile-Leiste (öffnet Sheet) | gleichnamig (neu gestaltet) |
| `CategoryMenu` | molecule | Bereich-Auswahl (Menü Desktop, Chips im Sheet) | MUI-`Select` |
| `ShoppingCategorySection` | molecule | Kopf + Liste der Zeilen | Teil von `ShoppingPage` |
| `ShoppingItemRow` | molecule | Varianten `regular` / `compact` / `done` | gleichnamig (neu gestaltet) |
| `ShoppingItemEditor` | organism | Formular-Inhalt; Hüllen: Inline (Desktop), Dialog (Tablet), `ShoppingItemSheet` (Mobile) | – |
| `ShoppingCartPanel` | organism | „Im Wagen“, Erledigte entfernen bzw. Hinweis | Teil von `ShoppingPage` |
| `ShoppingListDialog` | organism | Neue Liste (Dialog Desktop/Tablet, Sheet Mobile) | gleichnamig (neu gestaltet) |
| `ShoppingListDeleteDialog` | molecule | „Liste löschen?“ | Inline-Dialog in `ShoppingPage` |
| `UndoToast` | molecule | Toast mit Countdown-Ring und Rückgängig; **gemeinsam mit Pinnwand** (`10 §4`) | – |
| `ShoppingEmptyState` | molecule | keine Liste (Eltern/Kind), alles erledigt | `EmptyStateCard`-Nutzung |
| `useUpdateShoppingItem` | hook | **neu**, ruft die bestehende `updateShoppingItem()` auf (kein API-Change) | – |

`ShoppingPage` wird zur reinen Zusammensetzung (< 200 Zeilen). `ShoppingSummaryCard` im Dashboard folgt `02 §6` (`ShoppingCard`).

## 7. Zustände und Rechte

### Zustände

| Zustand | So sieht es aus |
|---|---|
| Laden | Skelett: Quick-Add-Platzhalter, 2 Bereichsköpfe, 3 Zeilen in Glas-Grau. Kein zentraler Spinner |
| Fehler beim Laden | Hinweis-Leiste „Die Einkaufslisten konnten nicht geladen werden.“ + [Nochmal] (`refetch`) |
| Keine Liste (Eltern) | Gestrichelte Tasche 🛍️, „Die Einkaufstasche ist noch leer.“, Text wie heute, Primär „Erste Liste anlegen“ |
| Keine Liste (Kind) | wie oben, ohne Knopf, Text „Sobald es eine Liste gibt, kannst du hier alles eintragen, was fehlt.“ + Schloss „Eine Liste kann ein Elternteil anlegen.“ |
| Liste ohne offene Artikel | 🎉 „Alles im Wagen – stark!“ + „Aktuell fehlt nichts. Neue Wünsche könnt ihr oben direkt ergänzen.“; Quick-Add bleibt sichtbar |
| Hinzufügen läuft | Knopf zeigt „Wird hinzugefügt …“, Feld bleibt bedienbar, doppeltes Absenden gesperrt |
| Abgehakt | Zeile wandert nach „Im Wagen“ (Kreis gefüllt, Name durchgestrichen, „{Name} · 14:10“). Toast 4 s „{Artikel} ist im Wagen“ + Rückgängig (= `toggle` erneut). Weitere Haken ersetzen den Toast („3 Artikel im Wagen“) |
| Wieder öffnen | Kreis in „Im Wagen“ antippen. Kein Toast |
| Artikel löschen | Sofort ausgeblendet, Toast 5 s „„{Artikel}“ gelöscht“ + Rückgängig. DELETE erst nach Ablauf, bei Rückgängig wird nichts gesendet |
| Erledigte entfernen (Eltern) | Wagen sofort leer, Toast 5 s „{n} Artikel aus dem Wagen entfernt“ + Rückgängig, `clear-checked` erst danach |
| Liste löschen (Eltern) | Dialog „Liste löschen?“ mit Reiter-Vorschau, „„{Name}“ und alle {n} Artikel verschwinden für alle. Das lässt sich nicht rückgängig machen.“, Knöpfe „Behalten“ / „Liste löschen“ (urgent). Kein Rückgängig (es gibt keinen Wiederherstellen-Endpunkt) |
| Fehler einer Aktion | Toast im Fehlerstil mit dem Server-Text (z. B. 409 „Abgehakte Artikel können nicht mehr bearbeitet werden.“). Eingaben bleiben stehen |
| Lange Texte | Name bricht um (nie abschneiden). Menge-Chip max. 180 mit …, voller Text im `title`. Notiz max. 2 Zeilen, ganz im Formular |

### Rechte in der Oberfläche

| Aktion | Admin | Elternteil | Kind |
|---|---|---|---|
| Listen ansehen, wechseln | ja | ja | ja |
| Artikel hinzufügen, bearbeiten, löschen | ja | ja | ja |
| Abhaken / wieder öffnen | ja | ja | ja |
| Liste anlegen | ja | ja | nein – kein Knopf, kein „+ Liste“ |
| Liste löschen | ja | ja | nein – kein ⋯ an der Listen-Karte |
| Erledigte entfernen | ja | ja | nein – Schloss-Hinweis statt Knopf |

Nicht erlaubte Aktionen werden **ausgeblendet**, nicht ausgegraut. Antwortet der Server trotzdem 403, kommt der Fehler-Toast mit dem Server-Text. `canManage` (aus `ShoppingPage`) bleibt die einzige Quelle.

## 8. Responsive Breakpoints

| Breite | Aufbau | Bereiche | Quick-Add | Bearbeiten · Neue Liste | Zeilen-Aktionen |
|---|---|---|---|---|---|
| ≥ 1600 | Board + rechte Spalte 400 | 2 Spalten | 1 Zeile | Inline · Dialog 480 | bei Hover/Fokus |
| 1200–1599 | Board + rechte Spalte 340 | 1 Spalte | 1 Zeile, Menge 140, Bereich 170 | Inline · Dialog 480 | bei Hover/Fokus |
| 900–1199 | 1 Spalte | 2 Spalten | 2 Zeilen | Dialog 560 | immer sichtbar |
| 600–899 | 1 Spalte | 1 Spalte | 2 Zeilen | Dialog Vollbreite − 32 | immer sichtbar |
| < 600 | Mobile | 1 Spalte | Leiste → Sheet | Bottom-Sheet | Zeile antippen → Sheet |

Breakpoints aus `tokens.breakpoint` (`sm 600`, `md 900`, `lg 1200`, plus 1600 wie bei Pinnwand). Keine eigenen Werte in Komponenten.

## 9. Design-Tokens

Es kommen **keine neuen Tokens** dazu. Verwendet werden:

| Zweck | Token |
|---|---|
| Listen-Akzent | `member.palette[].base` (Rand aktiver Reiter, Fokus Quick-Add) · `.avatar` (Kreis erledigt, Zähler, Balken, Farbmuster) · `.text` (Menge-Chip, Eyebrow der Listen-Karte) · `.soft` (aktiver Reiter, Chip-Fläche, Listen-Karte) · `.night` (Abend/Nacht für alle vier) |
| Flächen | `background.surface` (Glas), `background.elevated` (Menü), `background.surfaceSolid` (Sheet, Dialog), `background.scrim` |
| Text | `text.primary` / `secondary` / `tertiary` |
| Dringend | `urgent.from` → `urgent.to` (Chip, Schalter an), `urgent.line` (Linie links) |
| Kreis offen | `border.strong` (≥ 3 : 1) |
| Fokus | `focus.ring` (2 px), Eingabefeld zusätzlich `action.primary` 1,5 px |
| Fehler / Erfolg | `status.error`, `status.errorSoft`; Toast `action.strong` |
| Maße | `radius.card` 26, `radius.md` 18 (Zeile), `radius.control` 12, `size.touchTarget` 44 |

**Gespeicherte Listenfarbe → Akzent** (`listAccent`):

| Gespeichert | Akzent | base | avatar | text | soft | night |
|---|---|---|---|---|---|---|
| `#345B48` | Salbei `sage` | `#6f9a7e` | `#6f9a7e` | `#53765f` | `#e2ece5` | `#a9cdb4` |
| `#D6855F` | Ton `clay` | `#c98b6b` | `#c68564` | `#a05d3a` | `#f3e3d8` | `#e2a98c` |
| `#5B7DB1` | Taube `dove` | `#7a93ad` | `#7a93ad` | `#56718c` | `#e3e9f0` | `#b0c3d8` |
| `#9B6BB1` | Pflaume `plum` | `#9b7aa6` | `#9b7aa6` | `#856191` | `#ece3ef` | `#c7aed0` |
| `#CB8B33` | Butter `butter` | `#d4ad55` | `#b88e2f` | `#876822` | `#f6ecd2` | `#e7c98a` |
| `#C85C5C` | Rose `rose` | `#d98a8a` | `#d47b7b` | `#a84848` | `#f6e0e0` | `#eeb3b3` |

Die Werte stehen schon in `tokens/atelier.tokens.json` (`member.palette`). Die Tabelle gehört ins Theme; Komponenten lesen nur über `listAccent()`. Im Formular „Neue Liste“ zeigen die Farbmuster den Akzent (`avatar`), gespeichert wird weiter der alte Hex-Wert.

## 10. Accessibility

- **Struktur:** Reiter `role="tablist"` / `tab` mit `aria-selected`, Pfeiltasten wechseln. Jeder Bereich ist eine `section` mit Überschrift; die Zeilen sind eine Liste (`role="list"`).
- **Abhaken:** Der Kreis ist eine echte Checkbox (`aria-label` „{Artikel} abhaken“ bzw. „{Artikel} wieder öffnen“), Klickfläche 44 × 44, Leertaste schaltet. Nach dem Abhaken bleibt der Fokus an derselben Stelle in der Liste (nächste Zeile), nicht im Wagen.
- **Zeilen-Knöpfe:** „{Artikel} bearbeiten“ / „{Artikel} löschen“ als `button`, 40 × 40 sichtbar, 44 Klickfläche. Auf Desktop erscheinen sie auch bei Tastaturfokus in der Zeile (`:focus-within`).
- **Zusammenfassung pro Zeile** für Screenreader: „Hafermilch, 2 Packungen, dringend, Kühlregal, von Paul“.
- **Quick-Add:** sichtbare Platzhalter, aber echte Labels („Artikel“, „Menge“, „Bereich“, „Dringend“). Enter sendet. Ergebnis per `aria-live="polite"`: „Backpulver hinzugefügt“.
- **Formulare:** Fokus ins erste Feld, Esc schließt, Fokus zurück zum Auslöser. Zähler sind per `aria-describedby` verbunden. Bereich-Auswahl als `radiogroup` (Sheet) bzw. `listbox` (Menü, Pfeiltasten).
- **Toasts:** `role="status"` (Fehler `role="alert"`), Rückgängig per Tab erreichbar, Countdown pausiert bei Fokus/Hover.
- **Fokus:** `focus.ring` 2 px auf allen Bedienelementen, auf Zeilen als Ring um die Zeile.
- **Größen:** UI-Text min. 12 px (Desktop) bzw. 13 px (Mobile), Touch-Ziele 44 × 44. Caveat nur im Titel-Doodle, nie in Bedienelementen.
- **Bewegung:** Wandern in den Wagen 200 ms (Höhe + Deckkraft). Bei `prefers-reduced-motion` ohne Animation, nur Wechsel.
- **Farbe ist nie allein Träger:** „Dringend“ hat Text + Linie, erledigt hat Haken + Durchstreichung.

## 11. Abnahmekriterien

- [ ] Desktop 1920 × 1080 neben `21` (hell, Admin) und `23` (Abend, Kind); Mobile neben `22` und `24`.
- [ ] Demo-Daten wie im Mockup: 3 Listen, Wocheneinkauf mit 9 offenen (2 dringend, 1 mit Notiz) und 4 erledigten Artikeln in 5 Bereichen.
- [ ] Hinzufügen per Enter und Knopf; Menge, Bereich, Dringend; Bereich bleibt nach dem Absenden stehen.
- [ ] Bearbeiten inline (Desktop), Dialog (Tablet), Sheet (Mobile); erledigte Artikel ohne Bearbeiten.
- [ ] Abhaken + Rückgängig, wieder öffnen, Löschen + Rückgängig (DELETE erst nach 5 s), Erledigte entfernen + Rückgängig.
- [ ] Neue Liste und Liste löschen nur als Eltern; als Kind fehlen Knopf, „+ Liste“, ⋯ und „Erledigte entfernen“ (Schloss-Hinweis da).
- [ ] Leer (Eltern/Kind), alles erledigt, Laden, Fehler, lange Texte (100/30/300 Zeichen) geprüft.
- [ ] Listenfarben über `listAccent()`, gespeicherte Werte unverändert; keine Hex-Farben in Komponenten (`no-raw-colors.mjs`), alle Dateien < 200 Zeilen.
- [ ] Tastatur und Screenreader laut Abschnitt 10; Abend und Nacht laut Abschnitt 5; `contrast-check` grün.
- [ ] `npm run build` grün, PHP unverändert.

## 12. Entscheidungen (vom Product Owner bestätigt)

| # | Frage | Entscheidung |
|---|---|---|
| E1 | **Notiz** anzeigen und bearbeiten? Feld `note` gibt es in DB, Typ und API, die heutige Oberfläche setzt es nie. | Ja: in der Zeile (2 Zeilen) und im Formular; im Desktop-Quick-Add nicht. |
| E2 | **Artikel bearbeiten** neu in der Oberfläche? Endpunkt und `updateShoppingItem()` gibt es, nur der Hook fehlt. | Ja, über neuen Hook `useUpdateShoppingItem` (kein API-Change). |
| E3 | **Toast nach jedem Abhaken** mit Rückgängig (4 s, ersetzt sich)? | Ja. Alternative: kein Toast, nur Wieder-öffnen im Wagen. |
| E4 | **Verzögertes Löschen** (Artikel, Erledigte entfernen) mit 5 s Rückgängig statt sofort, wie Pinnwand? | Ja. |
| E5 | **Kinder** dürfen auch fremde Artikel bearbeiten und löschen (so erlaubt es der Server heute). | Bleibt so, Design zeigt es 1:1. |
| E6 | **Zähler** in Navigation und Eyebrow = offene Artikel **aller** Listen (17)? | Ja, Reiter zeigen die Zahl je Liste. |
