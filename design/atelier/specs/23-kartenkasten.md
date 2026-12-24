**Status: Entwurf.** Noch nicht freigegeben.

# 23 · Die Tafel, Kartenkasten, Bild pro Aufgabe, Familienregeln

Entwurf vom 18.12.2026, erweitert am 24.12.2026 um **die Tafel** (§12). **§12 geht vor**, wo es den Abschnitten davor widerspricht. Vorbild ist die magnetische Aufgabentafel, die viele Familien am Kühlschrank haben: Karten mit Bild und kurzem Text in Farbgruppen. Wir übernehmen die Idee, nicht die Vorlage. Katalog, Texte und Bilder (Emoji) sind eigene.

**Bilder (Entwurf):**
- `reference/95-kartenkasten-desktop-1920x1080.webp`: Kartenkasten hell und Abend
- `reference/96-kartenkasten-mobile-390x844.webp`: Handy: Kasten, Für wen, Eigene Karte, Bild, Regel loben, Lob, Kind, Abend
- `reference/97-kartenkasten-tablet-800x1280.webp`: Tablet hell und Abend
- `reference/98-kartenkasten-zustaende.webp`: Desktop: Auswahl, Eigene Karte, Bild im Aufgaben-Dialog, Regel loben, Lob, Kind-Sicht
- `reference/99-tafel-desktop-1920x1080.webp`: **Die Tafel** hell und Abend
- `reference/100-tafel-wand-1280x800.webp`: Die Tafel am Wandbildschirm, hell und Abend
- `reference/101-tafel-mobile-390x844.webp`: Handy: Eltern, Kind mit neuem Magnet, Ziel erreicht, Abend
- `reference/102-tafel-zustaende.webp`: Karte anheften, Kinderansicht, Ziel erreicht, Kinderansicht Abend

**Mockup-Quellen Tafel:** `mockups-source/tafel.html`, `tafel.js`, `tafel.css`. Parameter: `?ansicht=desktop|wand|handy`, `?state=stern|anheften|ziel`, `?as=paul`, `?theme=dark`.

**Mockup-Quellen Kartenkasten:** `mockups-source/kartenkasten.html`, `kartenkasten-tablet.html`, `kartenkasten-mobile.html`. Gemeinsam: `kartenkasten.css`, `kartenkasten.js` (Karten, Auswahl, Bild-Auswahl), `kartenkasten-regeln.js` (Regeln, Bilder in Aufgaben), `kartenkasten-daten.js` (Katalog). Baut auf `atelier.css`, `aufgaben.css` und `aufgaben.js` auf.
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
| Katalog | **Statisch im Frontend** (`src/features/tasks/cards/catalogue.ts`), rund 130 Karten in 7 Gruppen, keine Tabelle. |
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
| 🏠 Haushalt | rot | `rose` | 32 |
| 🎒 Schule & Lernen | orange | `clay` | 12 |
| 🥕 Essen & Trinken | grün | `sage` | 11 |
| 🫧 Körperpflege | hellblau | `dove` | 19 |
| 💛 Benehmen | dunkelblau | `navy` (neu) | 31, werden **Regeln** |

Zusammen 127 Karten. Jede Karte hat einen Sterne-Vorschlag (1 bis 3). Texte sind kurz und wo möglich positiv. „Nicht …“ ist erlaubt, wenn Familien die Karte so kennen („Nicht hauen“).

## 3. Informationsarchitektur

- **Aufgaben** bekommt oben den Knopf „🗃️ Aus dem Kartenkasten“ (neben „+ Aufgabe“, „+ Routine“). Er öffnet `/tasks/cards`.
- **Kartenkasten** `/tasks/cards`: Gruppen, Karten, Suche, Auswahl, „Für wen?“, „Eigene Karte“.
- **Unsere Regeln:** Karte in der rechten Spalte von Aufgaben (Eltern: loben, Kind: ansehen). Auf dem Handy eigene Ansicht `/tasks/rules`. Vorschlag: dieselbe Karte auch in „Mein Tag“ (Spec 22) unter dem Sternenglas.

## 4. Desktop (≥ 1101)

- Seitenleiste wie Aufgaben. Kopf 92 px: Eyebrow „Aufgaben · Kartenkasten · 127 Karten · 2 eigene“, `h1` 46 px „Aus dem *Kartenkasten*“ mit Kringel. Rechts „Zurück zu Aufgaben“, „+ Eigene Karte“.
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

## 11. Entscheidungen (Vorschlag, gilt mit der Freigabe)

1. **Lob-Höhe:** immer genau 1 Stern.
2. **Eigene Karten:** bleiben dauerhaft im Kartenkasten der Familie.
3. **Wochenzahl:** ein Kind sieht seine Magnete pro Regel.

## 12. Die Tafel (Ersatz für die Magnettafel am Kühlschrank)

**Ziel:** Eine Familie kann ihre echte Magnettafel abhängen und vermisst nichts. Die Tafel ist die neue Hauptansicht dieser Funktion, der Kartenkasten ist ihr Vorrat.

### 12.1 Was von der echten Tafel übernommen wird

| Echte Tafel | FamilyHub |
|---|---|
| Karten mit Farbe, Text und Bild | Kartenstreifen, 127 Karten in 7 Gruppen, gleiche Farblogik |
| Wochenraster Montag bis Sonntag | dasselbe Raster, heute hervorgehoben |
| Magnete je Kind | jedes Kind wählt eine **Form**, die Farbe kommt aus dem Profil |
| Namensschild mit Sterne-Ziel und Belohnung | Kinderschild, gespeist aus Sternenglas und Wunschregal (Spec 16) |
| Leere Karten zum Beschriften | „Eigene Karte beschriften“ |

**Dazu kommt:** Sterne zählen sich selbst, jede Woche beginnt eine leere Tafel, alte Wochen bleiben über die Pfeile sichtbar, die Tafel ist auch unterwegs dabei.

### 12.2 Aufbau

- Eigener Menüpunkt **Tafel** (`/board`), auch für Kinder.
- **Desktop:** oben die Kinderschilder, darunter das Raster (Karte 300 px, 7 Tage), rechts der Kartenkasten (340 px).
- **Wandbildschirm (1280 × 800):** ohne Seitenleiste und Kasten, 8 Karten ohne Scrollen, danach scrollt nur das Raster.
- **Handy:** ein Kind auf einmal, je Karte eine Wochenzeile. Offenes von heute steht oben, Regeln unten.
- **Zwei Bereiche:** „Das machen wir“ (Aufgaben) und „Darauf achten wir“ (Regeln aus Benehmen).

### 12.3 Bedienen

- **Magnet setzen:** Heute zeigt jede offene Karte einen gestrichelten Kreis in Form und Farbe des Kindes. Antippen setzt den Magneten: er fällt mit kurzem Überschwinger auf die Tafel, kleiner Funkenkranz, Sterne am Schild zählen hoch. Hinweis „Klack! …“ mit Rückgängig (6 s). Bei `prefers-reduced-motion` nur Wechsel ohne Bewegung.
- **Karte anheften:** aus dem Kasten ziehen **oder** antippen, danach „Für wen?“ (§4). Beides muss gehen, Ziehen allein reicht nicht (Tastatur, Handy).
- **Karte abnehmen:** Karte antippen → „Von der Tafel nehmen“. Gesetzte Magnete und Sterne bleiben in alten Wochen erhalten.
- **Ziel erreicht:** Konfetti und Dialog. „Jetzt einlösen“ sehen nur Eltern, Kinder sehen „Wunsch anfragen“ (Spec 16).

### 12.4 Rechte und Schutz

- **Kinder** setzen nur eigene Magnete und nur für heute. **Eltern** setzen alle, auch für vergangene Tage der laufenden Woche.
- **Regel-Magnete** setzen nur Eltern. Ein Magnet = 1 Stern, höchstens einer je Kind, Regel und Tag. Er ersetzt „Regel loben“ aus §7; der Lob-Dialog bleibt für die Notiz „Was war gut?“.
- **Nie** Abzug, rotes Kreuz oder „verpasst“. Ein leeres Feld bleibt einfach leer. Reihenfolge der Kinder ist fest, keine Rangliste.
- **Vertrauliche Karten** (Töpfchen, Bett bleibt trocken, Nacht durchschlafen, Toilette): nur für Eltern und das betroffene Kind, **nie** auf dem Wandbildschirm und nie bei Geschwistern. Der Server filtert, nicht die Oberfläche.
- **Geändert gegenüber §7:** Die gemeinsame Tafel zeigt Regeln und Magnete aller Kinder, wie die echte. „Meine Tafel“ zeigt Kindern nur die eigenen.

### 12.5 Datenmodell (Vorschlag, ersetzt `family_rules` und das Lob-Feld aus §1)

| Tabelle | Felder |
|---|---|
| `board_cards` | `uuid`, `card_key NULL`, `group_key`, `icon`, `title`, `stars`, `kind` (`TASK`/`RULE`), `is_private`, `sort`, `archived_at NULL` |
| `board_card_members` | `card_uuid`, `member_uuid`, `weekdays` |
| `board_marks` | `card_uuid`, `member_uuid`, `mark_date`, `ledger_uuid`, `created_by_member_uuid`, **UNIQUE** (`card_uuid`, `member_uuid`, `mark_date`) |
| `family_members` | `magnet_shape` |

- `board_marks` braucht es, weil `reward_ledger` pro Aufgabe nur eine Buchung erlaubt (`UNIQUE (task_uuid)`) und eine Woche sieben Magnete haben kann.
- Magnet und Sternbuchung entstehen in **einer** Transaktion. Rückgängig nimmt beide zurück. Doppeltippen erzeugt wegen `UNIQUE` keinen zweiten Stern.
- „Mein Tag“ (Spec 22) zeigt die offenen Tafelkarten von heute mit. Ein Haken dort setzt denselben Magneten.

### 12.6 Bausteine

`CardStrip`, `Magnet`, `KidPlate`, `BoardGrid`, `BoardCell`, `BoardPhoneRow`, `CardTray`, `MagnetPicker`, `GoalReachedDialog`. Wiederverwendet: `UndoToast`, `Dialog`, Personen-Chips, Wunschregal-Dienst.

### 12.7 Accessibility

- Raster als `table` mit Spalten- und Zeilenköpfen. Jeder Magnet ist ein Knopf: „Haustier füttern, Paul, Freitag, erledigt“.
- Form **und** Farbe unterscheiden Kinder. Zwei Kinder können nicht dieselbe Form wählen.
- Tippfläche mindestens 44 px, auch wenn der Magnet kleiner aussieht. Am Wandbildschirm mit drei Kindern pro Feld öffnet ein Tipp auf das Feld die Auswahl.

### 12.8 Reihenfolge der Umsetzung

1. Tafel mit Karten, Magneten und Sternen · 2. Regeln und vertrauliche Karten · 3. Wandansicht und Ziehen · 4. Bild an Aufgaben und Routinen (§6).
