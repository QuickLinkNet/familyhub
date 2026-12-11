# 05 · Barrierefreiheit (Ziel: WCAG 2.2 AA, Kerninfos AAA)

Bestehende A11y-Bausteine **bleiben und werden genutzt**: `AccessibilityLayout`, `SkipLink`, `#main-content` mit `tabIndex=-1`, `aria-label`s, Fokus-Ring aus `MuiCssBaseline`, Rollen-Filter der Navigation.

## 1. Kontrast (geprüft, siehe `07`, Skript `tools/contrast-check.mjs`)

| Paar | Verhältnis | Status |
|---|---|---|
| `text.primary #26302A` auf Papier `#F4F1EA` | 12,1 : 1 | AAA |
| `text.secondary #5D6861` auf Papier | 5,15 : 1 | AA |
| `text.tertiary #6B766F` (Mengen, Meta) | 4,2 : 1 | **nur ≥ 14 px/700 oder ≥ 18 px** |
| `#959F98` (`disabled`) | 2,4 : 1 | nur für deaktivierte Elemente (WCAG-Ausnahme) |
| `action.primary #3F5E4C` auf Papier | 6,4 : 1 | AA |
| Weiß auf Highlight-Mitte `#4C6C5A` | 5,8 : 1 | AA; der Text sitzt im dunklen Bereich, die hellste Ecke `#688C75` (3,75) trägt nur Großtext ≥ 24 px (Countdown) |
| Weiß auf urgent `#93533D` | 5,9 : 1 | AA. Deshalb ist der Verlauf `#B56D52 → #93533D` und der Text sitzt unten/mittig. Text auf dem hellen Mockup-Ton `#C07D5E` (3,3) ist verboten. |
| Handschrift-Name `#8F4F3A` (≥ 34 px) | 5,6 : 1 | AA |
| Chip-Texte star / warn / ok | 4,75 / 5,0 / 5,4 | AA |
| Avatar-Kürzel weiß auf `member.avatar` | ≥ 3,0 : 1 | Großtext-Regel (Kürzel 700, ≥ 11 px bei dekorativ). Avatare neben dem Namen sind `aria-hidden` |
| Farbiger Text in Familienfarbe | immer `member.text` | ≥ 4,5 : 1 |
| Dunkel/Nacht: alle Text-Tokens | ≥ 7 : 1 | AAA |

**Glas-Regel:** Der Kontrast wird gegen die **ungünstigste** Hintergrundstelle geprüft. Deshalb hat die Glasfläche min. 60 % Deckkraft (Fallback 88 %) und die Waschflächen liegen hinter dem Glas, nie direkt hinter Text.

## 2. Farbe ist nie allein Informationsträger

- Termin-Typen: `soft` = Schraffur + gestrichelter Rand, `past` = Deckkraft **und** Position links der Jetzt-Linie, `hot` = Verlauf **und** Text „in 18 Min“/„Jetzt“.
- Familienzugehörigkeit: Farbe + Kürzel/Name (Spur-Beschriftung).
- Status-Chips: Farbe + Wort („überfällig“, „bis 18:00“).
- Erledigt: Haken + Durchstreichen + `aria-checked`.
- `forced-colors: active` (Windows-Kontrastmodus): Szene aus, Glas → `Canvas`/`CanvasText`, Ränder sichtbar (Regel in `atelier.css`).

## 3. Tastatur & Fokus

- Alles ist mit der Tastatur erreichbar, die Reihenfolge entspricht der visuellen Reihenfolge (Sidebar → Header-Aktionen → Karten zeilenweise).
- Fokus-Ring: 3 px `focus.ring` (`#205D95` hell, `#B5DBFF` dunkel); auf der Highlight-Karte `focus.ringOnAccent` (Butter). **Niemals** `outline: none` ohne Ersatz.
- Tagesband:
  - `role="grid"` mit Zeilen (Mitglieder) und Termin-Buttons.
  - Pfeil links/rechts = vorheriger/nächster Termin in der Spur, hoch/runter = Spur wechseln, Enter = Details.
  - Alternative: Button „Als Liste anzeigen“ (Screenreader-Hinweis).
- `Strg K` fokussiert die Suche (nur wenn eine Suche existiert).
- Dialoge: Fokus-Falle, `Esc` schließt, Fokus kehrt zum Auslöser zurück (MUI-Standard beibehalten).
- Skip-Link „Zum Inhalt springen“ bleibt die erste fokussierbare Stelle.

## 4. Screenreader (Deutsch)

- Landmarks: `<nav aria-label="Hauptnavigation">` (Sidebar/Rail), `<nav aria-label="Mobile Hauptnavigation">` (Tab-Leiste), `<main>`, `<header>` pro Seite, Karten als `<section aria-labelledby>` mit ihrem Titel.
- Szene, Doodles, Grain, Klebestreifen: `aria-hidden="true"`.
- Handschrift-Name: Der ganze Satz ist ein `h1` „Guten Nachmittag, Jonas.“ (keine getrennten Ansagen).
- Countdown:
  - Visuell steht „18 Minuten“, angesagt wird „Als Nächstes in 18 Minuten: U9-Vorsorge für Ida, 16 bis 17 Uhr, Praxis Dr. Albers“.
  - `aria-live="polite"` **nur** beim Wechsel auf „Jetzt“, nicht jede Minute.
- Ringe: `role="img"`, `aria-label="Paul: 3 von 4 Aufgaben erledigt"`.
- Fortschritt: `role="progressbar"` mit `aria-valuenow/min/max` + `aria-valuetext="62 Prozent, Ostsee-Sommer 2027"`.
- Zähler-Badges: `aria-label="Kalender, 5 Termine heute"`.
- Abhaken: `aria-live="polite"` Toast „Spülmaschine ausräumen erledigt. 5 Sterne für Paul.“
- Zeiten mit `<time dateTime>`.

## 5. Touch & Motorik

- Ziele ≥ 44 × 44 (Desktop-Ausnahme 40 nur für Header-Pillen mit ≥ 8 px Abstand), Wand ≥ 56.
- Abhaken: Die **ganze Zeile** ist Trefferfläche, nicht nur die Checkbox.
- Keine Wisch-only-Aktionen. Swipe ist höchstens eine Abkürzung, die Aktion gibt es immer auch als Button.
- Keine Zeitlimits außer der Wand-Rotation (pausierbar, stoppt bei Interaktion).

## 6. Text & Sprache

- `<html lang="de">` (vorhanden). Silbentrennung `hyphens: auto` an Wand-Kacheln.
- Zoom 200 % und Textabstands-Overrides (WCAG 1.4.12) brechen nichts: keine festen Höhen für Textcontainer außer Einzeilern mit Ellipsis + Tooltip.
- Handschrift (Caveat) nur für kurze Texte. In den Einstellungen gibt es „Handschrift-Akzente“ an/aus (`data-familyhub-hand='off'` → Zettel in Nunito Sans 15/700, Name ohne Caveat). Das hilft z. B. bei Leseschwäche.

## 7. Reduced Motion / Transparency

Siehe `04` und `03 §5`. `prefers-reduced-transparency` → deckendes Glas.
