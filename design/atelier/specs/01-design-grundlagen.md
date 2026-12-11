# 01 · Design-Grundlagen „Atelier“

**Leitidee:** Ein ruhiges Familien-Atelier. Mattes Glas liegt auf handgeschöpftem Papier mit Aquarell-Flächen. Darauf kommen wenige, bewusst gesetzte handgezeichnete Akzente. Die App soll beruhigen statt zu alarmieren und sich persönlich anfühlen statt technisch.

Referenzbilder (verbindlich): `reference/01–07`. **Ziel: Die fertige App sieht auf diesen Viewports pixelnah wie die Referenzen aus.**

## 1. Die 7 Regeln

1. **Papier → Glas → Inhalt.** Es gibt drei Ebenen:
   - Szene (`fh-scene`, genau einmal pro Seite, `position: fixed`)
   - Glaskarten (`fh-glass`)
   - Inhalt

   Keine Glaskarte in einer Glaskarte. Innere Flächen sind halbtransparente weiße Felder (`rgba(255,255,255,.45–.6)`), die ohne Blur auskommen.
2. **Ein Highlight pro Ansicht.** Nur ein Element nutzt die tiefgrüne Highlight-Fläche, nämlich „Als Nächstes“ bzw. der aktuelle Termin. Alles andere bleibt Papier/Glas.
3. **Dringend ist Ton (Clay), nie Rot.** Für Termine in < 30 Min, die Jetzt-Linie und Überfälliges gilt `urgent`/`clay`. Echtes Rot (`status.error`) ist reserviert für Fehler und destruktive Aktionen.
4. **Farbe gehört den Menschen.** Familienfarben färben Avatare, Ringe, Termin-Spuren und Event-Chips. UI-Farbe ist Salbei, das Akzentgold ist Butter. Es gibt keine weiteren Buntfarben.
5. **Handschrift ist Emotion, nicht Bedienung.** Caveat und die Doodles kommen nur an diesen Stellen vor:
   - Vorname in der Begrüßung (mit Pinsel-Unterstrich)
   - Pinnwand-Zettel
   - Kringel um den Countdown
   - Zweig + Sonne im Header
   - Leerzustände

   Pro Ansicht gibt es maximal 3 Doodles. Niemals in Buttons, Formularen, Tabellen oder bei Zahlen mit Bedeutung.
6. **Ruhe vor Dichte.** Kartenabstand 22 px, Innenabstand 22–26 px, Radius 26 px (Shell 34 px). Lieber „+3 weitere“ als Gedränge.
7. **Nichts erfinden.** Jedes Element zeigt **echte Daten** aus der bestehenden API. Elemente ohne Datenquelle (z. B. „Mitnehmen“-Chips, „Unterwegs“) werden **ausgeblendet**, nicht mit Platzhaltern gefüllt (Details in `02-komponenten-mapping.md`).

## 2. Farbe

- Alle Werte stehen in `tokens/atelier.tokens.json` → `semantic.light | dark | night`.
- In Komponenten nur über die **MUI-Palette** (`primary`, `secondary`, `background.*`, `text.*`, `status`) oder über **CSS-Variablen `--fh-*`** (`tokens/atelier.css`). **Hex-Werte in Komponenten sind verboten** (ein Lint-Check dafür steht in `07`).

| Rolle | Hell | Abend (dark) | Nacht (Wand) |
|---|---|---|---|
| Hintergrund | `#F2EEE4` + Aquarell | `#151C18` + gedämpfte Flächen | `#0F1512`, Flächen 45 % |
| Glas | `rgba(252,250,244,.60)` blur 22 | `rgba(36,46,41,.62)` blur 22 | deckend `#18201C`, **kein Blur** |
| Text | `#26302A` / `#5D6861` | `#ECE8DD` / `#B3BCB3` | `#E6DFCF` / `#AAB2A6` |
| Primär (UI) | `#3F5E4C` | `#9CC4A8` | `#B5D2BC` |
| Highlight-Karte | Verlauf `#688C75→#3C5848` | `#4F735D→#2F4639` | `#34463B→#223028` |
| Dringend | `#B56D52→#93533D` | gleich | `#93533D→#7A4331` |

**Familienfarben:**
- Es gibt 8 feste Familienfarben (`member.palette`), jeweils mit `base`, `avatar`, `text`, `soft` und `night`.
- Avatar-Hintergrund ist `avatar`, darauf weißes Kürzel in 700.
- Farbiger Text auf Papier ist immer `text` (≥ 4.5:1).
- Getönte Event-Chips: Hintergrund `color-mix(base 26 %, weiß 85 %)`, Text `color-mix(base 62 %, schwarz)`.

## 3. Schrift

- **Instrument Serif 400:** Begrüßung, Uhrzeit, Countdown, Prozentzahlen und Seitentitel. Nur ≥ 28 px.
- **Nunito Sans (variabel 400–800):** die gesamte UI. Standard ist Gewicht 600, Karten-Titel 700, Highlight-Titel 800.
- **Caveat 600:** siehe Regel 5.
- **Tabellenziffern** (`font-variant-numeric: tabular-nums`) für alle Uhrzeiten, Zähler und Sterne.
- **Self-hosting:**
  - Schriften lokal über `@fontsource` laden, nicht per Google-CDN (Datenschutz und Offline-Betrieb auf dem Raspberry Pi).
  - `font-display: swap`.
  - Preload nur für Nunito Sans.
- Die Typo-Skala steht in `tokens → typography.scale`. Im Wandmodus wird sie mit ×1,25 skaliert, die Mindestgröße liegt dort bei 16 px.

## 4. Formen & Tiefe

| Element | Radius |
|---|---|
| Shell/Sidebar | 34 |
| Karten | 26 |
| Innenflächen | 18 |
| Controls | 12 |
| Chips/Buttons | pill |
| Zettel | 16 |

- **Schatten:** weich, grünlich und lang (`shadow.card`). Dazu kommt oben eine helle Kante als Inset.
- **Zettel:** 1–1,5° gedreht (abwechselnd ±), mit einem Klebestreifen oben in der Mitte (`assets/doodles/tape.svg` bzw. `::after`).
- **Icons:**
  - Linien-Icons mit 1,8 px Strich und runden Enden (Stil wie im Sprite `mockups-source/icons.js`).
  - In MUI dürfen die vorhandenen `*Rounded`-Icons bleiben. Größe 20 (Navigation 19, Wand 26).

## 5. Logo

- **Bildmarke:**
  - Organischer Kiesel in Salbei-Verlauf.
  - Darauf ein Haus aus einer durchgehenden Linie (Creme, 4 px).
  - Unten zwei Blätter in Butter und Ton.
  - Datei: `assets/logo-mark.svg`.
- **Wortmarke:** „Family“ in Instrument Serif 400 + „*Hub*“ kursiv in Primär-Salbei. Darunter die Unterzeile „Euer Zuhause, gemeinsam.“ (11,5 px, `text.secondary`).
- **Varianten:**
  - `logo-mark-mono.svg`: einfarbig, `currentColor`.
  - `icon-maskable.svg`/PNG: PWA mit Safe-Zone 80 %.
  - `favicon.svg`.
- **Schutzraum:** ½ Markenhöhe. Mindestgröße 24 px.

## 6. Ton der Texte (Microcopy)

- Deutsch, du-Form, warm und kurz.
- Statt „Keine Daten“ heißt es z. B. „Alles erledigt für heute – Zeit für Kakao.“
- Fehlermeldungen beruhigen und bieten eine Aktion an: „Kalender nicht erreichbar. Wir versuchen es gleich nochmal. Deine Daten sind sicher. [Erneut versuchen]“.
- Bestehende Texte, die nicht im Mockup vorkommen, **bleiben** unverändert (keine Funktionsänderung durch Umformulieren).
