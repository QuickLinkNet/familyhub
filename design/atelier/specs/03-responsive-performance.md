# 03 · Layout, Responsive & Performance

## 1. Breakpoints & Layout-Modi

| Modus | Bedingung | Navigation | Referenz |
|---|---|---|---|
| **Mobile** | `< 600` (Portrait), auch `600–899` | `AppTabBar` unten + Header in der Seite | `03`, `06` |
| **Tablet / Touch** | `900–1199`, **oder** `pointer: coarse` und `≥ 900` | `AppRail` links (104 px) | `02`, `05` |
| **Desktop** | `≥ 1200` und `pointer: fine` | `AppSidebar` (288 px) | `01`, `04` |
| **Wand** | Route `/wall` (`presentation='wall'`) | `AppRail`, Wand-Typoskala ×1,25 | `02`, `05` |

Die Modus-Ermittlung erfolgt in genau einem Hook, `useLayoutMode()` (`useMediaQuery` + `(pointer: coarse)`). Andere Komponenten fragen keine eigenen Breakpoints ab.

## 2. Desktop (Referenz 1920 × 1080)

- Shell: `grid-template-columns: 288px 1fr`, `gap 28`, `padding 28`.
- Hauptbereich (Übersicht):
  - Header 92 px.
  - Zeile 1: `1fr 420px`, Höhe 316. Enthält Tagesband und „Als Nächstes“.
  - Zeile 2+: Raster `1.18fr 1fr 1fr 1fr`, Zeilenhöhe min. 302, `gap 22`.
- Bei 1920 × 1080 mit Standardkarten passt alles ohne Scrollen. Weitere Karten führen zu vertikalem Scrollen der Seite. Die Sidebar bleibt dabei `sticky` (`height: calc(100vh - 56px)`).
- **1200–1599:** Raster 3 Spalten; „Als Nächstes“ 380 px; Sidebar 264 px.
- **≥ 2200 (4K/TV):** `max-width: 2400px`, zentriert. Die Typo skaliert nicht weiter.
- Karten innen dürfen **nicht** scrollen (Ausnahme: „Wer macht was?“-Spalten an der Wand). Überlauf wird mit „+N weitere“ gelöst.

## 3. Tablet / Wand (Referenz 1280 × 800)

- `grid-template-columns: 104px 1fr`, Inhalt mit Header 96 px + 3 Spalten `0.62fr 1.32fr 0.8fr`, `gap 22`, `padding 24`.
- Touch-Ziele **≥ 56 px** (`--fh-touch`), Checkboxen 30 px mit 56-px-Trefferfläche.
- Lesbarkeit aus 2–3 m:
  - Uhrzeit 72 px
  - Namen 30 px
  - Aufgaben 15–17 px/700
  - nichts unter 16 px

  Kontrast mindestens AA, Kerninfos AAA.
- **Hochformat (800 × 1280):** Header, dann „Heute“ (Highlight + 4 Termine) volle Breite, darunter „Wer macht was?“ volle Breite (Kinder nebeneinander), darunter Essen und Einkauf nebeneinander. Die Rail wird zur unteren Leiste (wie Mobile, aber 80 px hoch).
- **Querformat kleiner (1024 × 768):** rechte Spalte unter die Mitte, Kinderspalten scrollen horizontal mit Snap.

## 4. Mobile (Referenz 390 × 844)

- Padding 20, Abstand 16, sicherer Bereich: `env(safe-area-inset-top/bottom)`.
- Reihenfolge der Übersicht:
  1. Header (Logo 44, Eyebrow „MI, 9. DEZ · 3° NIESEL“, „Hallo, *Jonas.*“ 34 px, Glocke)
  2. Mitglieder-Filterchips, horizontal scrollend. Sie filtern Heute-Liste und Aufgaben, der Zustand liegt im Speicher und wird nicht persistiert.
  3. `NextUpCard`
  4. „Heute“-Liste (restliche Termine) + „Kalender ›“
  5. „Meine Aufgaben“ (eigene, offen) + Zähler
  6. danach alle übrigen aktivierten Karten in Präferenz-Reihenfolge, einspaltig
- Tab-Leiste schwebend (12 px Rand); der Inhalt bekommt `padding-bottom: 72 + 24 + safe-area`.
- Einhand-Bedienung: Primäraktionen in der unteren Hälfte (FAB, Tab-Leiste, Buttons der Highlight-Karte). Dialoge erscheinen auf Mobile als Bottom-Sheet (`fullScreen` nur bei langen Formularen).
- Kleine Geräte (360 × 640): Countdown 52 px, Filterchips mit nur Avatar + Name.
- Querformat Mobile: Tab-Leiste bleibt unten, Inhalt zweispaltig ab 700 px Breite.

## 5. Glas-Performance & Raspberry Pi 4

**Ziel:**
- Raspberry Pi 4 (Chromium, 1080p): ≥ 50 fps beim Scrollen, Startseite interaktiv < 2,5 s im LAN.
- Mobile Mittelklasse: LCP < 2,0 s, CLS < 0,05, INP < 200 ms.

**`data-familyhub-perf`** auf `<html>`, gesetzt vom `AppearanceProvider`:

| Wert | Wann | Wirkung |
|---|---|---|
| `full` | Standard | Glas mit `backdrop-filter` (blur 22), Ambient-Drift |
| `lite` | **automatisch**, wenn eine der Bedingungen zutrifft: `navigator.hardwareConcurrency ≤ 4 && deviceMemory ≤ 4`, UA enthält `armv7`/`aarch64` + Linux (Pi), `prefers-reduced-transparency`, Scheme `night`. **Zusätzlich manuell** in „Ansicht & Ruhezeiten“: Schalter „Leistungsmodus (empfohlen für Wand-Displays)“ → `localStorage 'familyhub:perf'` (`auto` \| `full` \| `lite`) | Kein `backdrop-filter`; Glas wird deckend `background.elevated`; Waschflächen ohne Blur (vorgerenderter Verlauf); keine Ambient-Animation |

**Weitere Regeln:**
- Die Szene liegt `position: fixed` mit `contain: strict` und wird **einmal** gerendert, kein Re-Render bei Routenwechsel (liegt außerhalb von `<Suspense>`).
- Maximal ein Blur-Layer pro Karte. **Keine** Blur-Elemente innerhalb von scrollenden Listen (Listenzeilen nutzen inset-Flächen ohne Blur).
- Animationen nur über `transform`/`opacity`. Keine Animation von `filter`, `box-shadow`, `width` oder `backdrop-filter`.
- Waschflächen: CSS `radial-gradient` + `filter: blur(30px)` nur im `full`-Modus; `will-change` nicht dauerhaft setzen.
- **Schriften:** 3 Familien, insgesamt ≤ 180 kB WOFF2. Nur Latin-Subset und benötigte Gewichte; `font-display: swap`; Preload nur für Nunito Sans.
- **Bilder** (Erinnerungen, Rezepte): Thumbnails, `loading="lazy"`, `decoding="async"`, feste `aspect-ratio` gegen CLS.
- Grain-Textur: `assets/grain.png` (220 × 220, wird gekachelt). Kein SVG-`feTurbulence` zur Laufzeit.
- **Bundle:**
  - Atelier-Code (Theme + Szene + Doodles) < 25 kB gzip.
  - Keine neue Runtime-Abhängigkeit außer `@fontsource/*`.
  - Keine Animationsbibliothek (CSS reicht).
- **Polling/Uhr:** Ein zentraler Minuten-Tick (`useNow(30_000)`) für Uhr, Countdown und Jetzt-Linie. Keine weiteren Intervalle pro Karte.

## 6. Dichte & Inhalte, die nicht passen

| Situation | Verhalten |
|---|---|
| Lange Namen/Titel | 1 Zeile mit Ellipsis (`title`-Attribut + Tooltip); Wand: max. 2 Zeilen mit `hyphens: auto` (`lang="de"`) |
| > 6 Familienmitglieder im Tagesband | Spurenhöhe 37 → 30 px; ab 9 Mitgliedern scrollt der Bereich vertikal mit sichtbarem Fade |
| Viele Termine gleichzeitig in einer Spur | Überlappende Chips stapeln auf halbe Höhe; ab 3 zeigt ein Chip „+2“ (öffnet Liste) |
| Keine Kinder | Ringe/Rangliste/„Wer macht was?“ zeigen alle Mitglieder |
| 1 Mitglied | Tagesband mit einer Spur, keine Filterchips |
| Sehr große Systemschrift (200 %) | Layout bricht in eine Spalte um, kein horizontales Scrollen (WCAG 1.4.10) |
