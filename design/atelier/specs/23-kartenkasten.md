**Status: Entwurf.** Noch nicht freigegeben.

# 23 · Kartenkasten, Bild pro Aufgabe, Familienregeln

Entwurf vom 18.12.2026. Vorbild ist die magnetische Aufgabentafel, die viele Familien am Kühlschrank haben: Karten mit Bild und kurzem Text in Farbgruppen. Wir übernehmen die Idee, nicht die Vorlage. Katalog, Texte und Bilder (Emoji) sind eigene.

**Bilder (Entwurf):**
- `reference/95-kartenkasten-desktop-1920x1080.webp`: Kartenkasten hell und Abend
- `reference/96-kartenkasten-mobile-390x844.webp`: Handy: Kasten, Für wen, Eigene Karte, Bild, Regel loben, Lob, Kind, Abend
- `reference/97-kartenkasten-tablet-800x1280.webp`: Tablet hell und Abend
- `reference/98-kartenkasten-zustaende.webp`: Desktop: Auswahl, Eigene Karte, Bild im Aufgaben-Dialog, Regel loben, Lob, Kind-Sicht

**Mockup-Quellen:** `mockups-source/kartenkasten.html`, `kartenkasten-tablet.html`, `kartenkasten-mobile.html`. Gemeinsam: `kartenkasten.css`, `kartenkasten.js` (Karten, Auswahl, Bild-Auswahl), `kartenkasten-regeln.js` (Regeln, Bilder in Aufgaben), `kartenkasten-daten.js` (Katalog). Baut auf `atelier.css`, `aufgaben.css` und `aufgaben.js` auf.
Parameter: `?state=auswahl|eigen|bild|regeln|lob`, `?as=paul` (Kind), `?theme=dark` (Abend). Tablet kennt `auswahl|eigen|regeln`.

Werte daraus ablesen, den Code nicht kopieren.

## 0. Was bleibt

- **Aufgaben, Routinen, Sterne, Wunschregal und Bonus-Sterne bleiben** wie in Spec 12 und 16. Der Kartenkasten legt nur ganz normale Aufgaben bzw. Routinen-Schritte an, über die vorhandenen Endpunkte.
- **Rechte bleiben:** Nur Eltern (und Admin) öffnen den Kartenkasten, bearbeiten Regeln und loben. Kinder sehen ihre Regeln und ihr Lob, sonst nichts Neues.
- **Sterne-Logik bleibt:** Sterne gibt es fürs Erledigen (wie heute) und als Bonus (wie heute). Das Lob für eine Regel ist ein Bonus-Stern.
- Wer keine Bilder will, merkt nichts: Aufgaben ohne Bild sehen aus wie bisher.

## 1. Datenmodell (Vorschlag, nicht beschlossen)

| Was | Vorschlag |
|---|---|
| Bild an Aufgabe | `tasks.icon` `VARCHAR(16) NULL`, ein Emoji als Text. Leer = wie bisher. |
| Bild an Routinen-Schritt | `routine_steps.icon` `VARCHAR(16) NULL`, gleich. |
| Herkunft (für das ✓-Abzeichen) | `tasks.card_key` / `routine_steps.card_key` `VARCHAR(40) NULL`, z. B. `haushalt.3`. Fehlt er, vergleicht die Seite Titel + Bild. |
| Katalog | **Statisch im Frontend** (`src/features/tasks/cards/catalogue.ts`), rund 90 Karten in 7 Gruppen, keine Tabelle. |
| Eigene Karten | `family_cards (id, family_id, group_key, icon, title, stars, created_by, created_at)`. |
| Regeln | `family_rules (id, family_id, card_key NULL, icon, title, member_id NULL, sort, active, created_at)`. `member_id NULL` = gilt für alle Kinder. |
| Lob | Vorhandene Bonus-Sterne, plus `rule_id NULL` an der Buchung. Text im Sternenbuch: „Regel: <Titel>“. Wochenzahl = Buchungen mit `rule_id` seit Montag. |

Migrationen nur als neue fortlaufende Datei. PHP 8.0 beachten.

## 2. Farbgruppen

7 Gruppen, aber nur 6 Atelier-Akzente. Dafür kommt **ein neuer gedeckter Akzent `navy`** dazu. **Er braucht einen Token in `src/theme/`** (hell `#6b7aa6` / Avatar `#5f6e99` / Text `#435282` / Fläche `#e2e6f1`; Abend `#b7c2e4`, Fläche 15 %). Die Kontraste müssen `tools/contrast-check.mjs` bestehen.

| Gruppe | Wie an der Tafel | Akzent | Karten |
|---|---|---|---|
| 🌅 Morgen | gelb | `butter` | 12 |
| 🌙 Abend | lila | `plum` | 10 |
| 🏠 Haushalt | rot | `rose` | 22 |
| 🎒 Schule & Lernen | orange | `clay` | 12 |
| 🥕 Essen & Trinken | grün | `sage` | 10 |
| 🫧 Körperpflege | hellblau | `dove` | 12 |
| 💛 Benehmen | dunkelblau | `navy` (neu) | 14, werden **Regeln** |

Zusammen 92 Karten. Jede Karte hat einen Sterne-Vorschlag (1 bis 3). Texte sind kurz, positiv und ohne „nicht“.

## 3. Informationsarchitektur

- **Aufgaben** bekommt oben den Knopf „🗃️ Aus dem Kartenkasten“ (neben „+ Aufgabe“, „+ Routine“). Er öffnet `/tasks/cards`.
- **Kartenkasten** `/tasks/cards`: Gruppen, Karten, Suche, Auswahl, „Für wen?“, „Eigene Karte“.
- **Unsere Regeln:** Karte in der rechten Spalte von Aufgaben (Eltern: loben, Kind: ansehen). Auf dem Handy eigene Ansicht `/tasks/rules`. Vorschlag: dieselbe Karte auch in „Mein Tag“ (Spec 22) unter dem Sternenglas.

## 4. Desktop (≥ 1101)

- Seitenleiste wie Aufgaben. Kopf 92 px: Eyebrow „Aufgaben · Kartenkasten · 92 Karten · 2 eigene“, `h1` 46 px „Aus dem *Kartenkasten*“ mit Kringel. Rechts „Zurück zu Aufgaben“, „+ Eigene Karte“.
- **Drei Spalten:** 280 px Register · flexibel Karten · 420 px rechte Spalte.
- **Register:** Zeilen 52 px, links ein 6 px Farbstreifen wie die Trennkarte im Kasten, Emoji, Name, Anzahl. Oben „Alle Karten“, unten „Eigene Karten“. Bei Auswahl zeigt die Gruppe statt der Anzahl die Zahl der gewählten Karten (gefüllt).
- **Karten:** Suche (50 px) plus „Häkchen zeigen für“ Paul/Lina/Ida. Darunter Gruppenkopf (Emoji, Name 32 px Display, „23 Karten · 2 davon hat Paul schon“, Unterstrich in Gruppenfarbe). Raster 5 Spalten, Abstand 14 px.
- **Karte** (min. 164 px hoch, Radius 22): oben Fläche in Gruppenfarbe mit 5 px Kante, Bild 70 px im weißen Kreis, Text 14,5 px fett zentriert, Sterne-Chip. Benehmen zeigt „Regel“ statt Sternen.
  - **✓ Paul** (grün, rechts oben): diese Karte hat das gewählte Kind schon als Aufgabe, Schritt oder Regel. Antippen geht trotzdem.
  - **Ausgewählt:** 3 px Rahmen in Gruppen-Textfarbe, gefüllter Haken links oben.
  - Letzte Kachel „+ Eigene Karte“ gestrichelt.
- **Rechte Spalte ohne Auswahl:** „Ausgewählt 0“ mit Hinweis, „Auf Pauls Tafel“ (Chips mit Bild), „Benehmen wird zur Regel“.
- **Rechte Spalte mit Auswahl („Für wen?“):** Kinder als Mehrfachauswahl (+ „Alle“), „Als …“ in drei Teilen: **Einmal** (Fälligkeit wie im Aufgaben-Formular) · **Regelmäßig** (Wochentage) · **In Routine** (Tageszeit Morgens/Nachmittags/Abends, dann vorhandene Routine des Kindes oder neue). Liste der Karten mit Sterne-Stepper (Vorschlag aus der Karte) und Abwählen. Hinweis, was passiert. Knopf „+ 3 Aufgaben für Paul“. Routinen-Schritte haben keine eigenen Sterne (wie heute), der Stepper verschwindet dann.
- **Benehmen-Karten** ausgewählt: Der Knopf heißt „Zu den Regeln“, „Als …“ entfällt, nur „Für wen?“ (alle oder ein Kind).

## 5. Tablet und Mobile

- **Tablet 800 × 1280:** eine Spalte. Kopf mit Zurück-Knopf, Suche + Kinderwahl, Gruppen als waagerechte Chips (48–52 px), Raster 4 Spalten. „Für wen?“ und „Eigene Karte“ als Dialog über der unteren Leiste.
- **Mobile 390 × 844:** Kopf „Kartenkasten“ mit Zurück und „+“, Suche, Gruppen-Chips (wischen), Raster 3 Spalten (Karte 140 px, Bild 54 px). ✓ nur als runder Haken. „Für wen?“, „Eigene Karte“, Bild-Auswahl und „Regel loben“ als Sheet. Die Seite scrollt, Karten schrumpfen nie (`flex: none`).

## 6. Bild pro Aufgabe

- **Aufgaben- und Routinen-Dialog:** vor dem Titel ein Bild-Knopf 64 px (Stift-Abzeichen). Antippen öffnet die Bild-Auswahl darunter: Suche, Reiter „Vorschläge“ (passend zum Titel), „Zuletzt“, Zuhause, Tiere, Schule, Essen, Ich. Raster 50 px. „Ohne“ entfernt das Bild. Bei Routinen sitzt derselbe Knopf (44 px) in jeder Schrittzeile.
- **Aufgabenzeile:** Bild 44 px in heller Kachel zwischen Häkchen und Text.
- **Routinen-Schritt:** Emoji 20 px vor dem Text, durchgestrichen bleibt nur der Text.
- **Mein Tag** zeigt schon heute ein Emoji je Aufgabe (Spec 22 §6, `KidTaskRow`). Mit `icon` kommt es aus den Daten statt aus einer Zuordnung.

## 7. Familienregeln

- Regeln sind **keine Aufgaben**: nichts zum Abhaken, keine Fälligkeit. 3 bis 8 Regeln pro Familie, wahlweise nur für ein Kind („nur Ida“).
- **Eltern:** Karte „Unsere Regeln“, Raster 3 Spalten. Hat es gut geklappt, Regel antippen → Dialog: großes Bild, Titel, „Wer hat es gut gemacht?“ (Kinder mit Wochenzahl), optional „Was war gut?“ (sieht nur das Kind), Knopf **„Gut gemacht! +1 Stern“** (gold). Danach Toast „Gut gemacht, Paul! +1 Stern · Regel: Bitte und Danke sagen“ mit Rückgängig (6 s). „Zuletzt gelobt“ zeigt die letzten Einträge.
- **Kind (`?as=paul`):** „Unsere Regeln · Das ist uns wichtig“, nur die Regeln, die für Paul gelten, je mit Sternen und „3×“ diese Woche. Null zeigt „kommt noch“. Unten „Diese Woche 10× gelobt“.
- **Feste Regel:** Es gibt **nie** Minuspunkte, Abzug, einen Knopf „Regel gebrochen“, rote Markierungen oder Ranglisten. Kein Kind sieht das Lob der Geschwister. Regeln stehen nicht auf dem Wandbildschirm mit Namen und Zahlen.

## 8. Zustände

| `?state=` | Desktop | Tablet | Mobile |
|---|---|---|---|
| leer | Kartenkasten, Haushalt | dto. | dto. |
| `auswahl` | 3 Karten gewählt, „Für wen?“ rechts | Dialog | Sheet |
| `eigen` | Dialog „Eigene Karte“ mit Vorschau | Dialog | Sheet ohne Vorschau |
| `bild` | Aufgaben mit Bildern + Dialog mit Bild-Auswahl | – | Sheet über Aufgaben |
| `regeln` | Aufgaben + Dialog „Regel loben“ | Regeln + Dialog | Regeln + Sheet |
| `lob` | Toast, Regel mit „+1 Paul“ | – | Toast |
| `?as=paul` | Aufgaben mit Bildern + „Unsere Regeln“ | Regeln + Aufgaben | dto. |

Leer: keine Eigenen Karten → Register zeigt „Eigene Karten 0“; keine Regeln → Karte „Noch keine Regeln. Wählt sie aus Benehmen.“ Suche ohne Treffer → „Keine Karte gefunden. Eigene Karte anlegen?“

## 9. Bausteine

| Baustein | Wiederverwendung |
|---|---|
| `CardTile` (Karte, ✓, Auswahl) | neu, Akzent über `data-acc` wie Ziele/Schätze |
| `CardRegister` (senkrecht/waagerecht) | neu, Zeile wie Navigation |
| `CardAssignPanel` („Für wen?“) | Personen-Chips und Wochentage aus `TaskForm`/`RoutineForm`, `SegmentTabs` |
| `OwnCardDialog` | `Dialog`/Sheet, `TextField` mit Zähler |
| `IconPicker` | **ein** Baustein für Karte, Aufgabe, Schritt; Raster wie Symbolwahl in Ziele |
| `TaskRow`, `RoutineStep` | bestehend, nur `icon` davor |
| `RulesCard`, `PraiseDialog`, `KidRulesCard` | `Dialog`, `UndoToast`, Bonus-Sterne-Service |

Jede Datei unter 200 Zeilen. Farben nur aus `src/theme/`.

## 10. Accessibility

- Bilder sind `aria-hidden`; der Text trägt die Bedeutung. Karten ohne Text gibt es nicht.
- Karten sind `role="checkbox"` mit `aria-checked`; ✓-Abzeichen steckt im `aria-label` („hat Paul schon“).
- Register ist `tablist`, „Als …“ eine `radiogroup`, Bild-Auswahl eine `radiogroup`.
- Tippflächen ≥ 48 px (Karten deutlich größer), Kontrast ≥ 4.5:1 hell und Abend, auch für `navy`.
- Toast mit `role="status"`, Rückgängig per Tastatur erreichbar.

## 11. Offene Fragen an den Product Owner

1. **Lob-Höhe:** immer genau +1 Stern, oder dürfen Eltern 1, 2 oder 3 wählen?
2. **Eigene Karten:** dauerhaft im Kartenkasten der Familie speichern (Vorschlag), oder nur einmal als Aufgabe anlegen?
3. **Wochenzahl fürs Kind:** sieht Paul pro Regel „3× gelobt“ (Entwurf), oder nur die Summe der Woche?
