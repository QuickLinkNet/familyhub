# MASTER-PROMPT · FamilyHub Redesign „Atelier“

> Auftrag für die umsetzende KI im Repo `QuickLinkNet/familyhub`. Dieses Paket liegt dort auf `master` unter `design/atelier/` und ist der **Single Point of Truth (SPOT)**.

---

Du bist Senior Frontend Engineer und setzt in **FamilyHub** (Vite · React 19 · TypeScript · MUI 7 · React Query · PHP/SQLite-API) das freigegebene neue Standard-Design **„Atelier“** um. Ziel: Die App sieht am Ende **pixelnah wie die Referenzbilder** aus. Gleichzeitig bleiben **alle bestehenden Funktionen, Daten, Schnittstellen und Berechtigungen exakt erhalten**.

## Quellen der Wahrheit (in dieser Reihenfolge)

0. **`design/atelier/ansicht.html` – Single Point of Truth.** Im Browser öffnen. Zeigt das komplette Design (Logo, Farben, Schrift, Formen, Bausteine, Icons, Bewegung, Ton, Login, alle Screens) und verlinkt zu jeder Detaildatei unten.
1. `design/atelier/reference/*.webp`: verbindliche Optik
   - `01` Desktop hell
   - `02` Wand/Tablet hell
   - `03` Mobile hell
   - `04` Desktop Abend
   - `05` Wand Nacht
   - `06` Mobile Abend
   - `07` Komponentenboard
   - `08–12` Login (Desktop, Tablet, Mobile, Abend, Board) → `specs/08-login.md`
   - `13–14` Essensplan (Desktop, Mobile) → `specs/09-essensplan.md`
   - `15–20` Pinnwand (Desktop, Mobile, je Abend, Zustände & Rechte, Maße) → `specs/10-pinnwand.md`
   - `21–26` Einkauf (Desktop, Mobile, je Abend, Zustände & Rechte, Maße) → `specs/11-einkauf.md`
   - `27–32` Aufgaben & Routinen (Desktop hell/Abend, Tablet, Mobile hell + Abend, Zustände & Rechte, Maße) → `specs/12-aufgaben.md`
2. `design/atelier/tokens/atelier.tokens.json`: alle Werte. Keine eigenen Farben oder Abstände erfinden.
3. `design/atelier/specs/01–12`: Regeln, Mapping, Layout, Motion, A11y, Plan, Abnahme, Login, Essensplan, Pinnwand, Einkauf, Aufgaben
4. `design/atelier/mockups-source/*.html`: HTML/CSS-Mockups als Maß- und Strukturreferenz. Werte daraus ablesen, **den Code nicht kopieren**. Mockups sind statisch; im Zweifel gelten Tokens und Specs.
5. `design/atelier/tokens/atelier.preset.ts`, `atelier.css`, `assets/`, `tools/`: direkt verwendbare Startdateien

## SPOT & Zusammenarbeit (verbindlich)

- **Der SPOT liegt im Repo auf `master` unter `design/atelier/`.** Er wird nicht kopiert, nicht verschoben und nicht in deinem Branch verändert.
- **Nur der Auftraggeber ändert den SPOT.** Das passiert mit Commits `docs(design): …` direkt auf `master`, jede Änderung steht in `design/atelier/CHANGELOG.md`.
- **Vor jeder Phase:** `git fetch origin` und dann `git merge origin/master` in deinen Feature-Branch. Danach liest du, was sich am SPOT geändert hat: `git diff <letzter SPOT-Stand>..origin/master -- design/atelier` und `CHANGELOG.md`. Neue Vorgaben setzt du in der laufenden Phase um.
- **Im Phasenbericht** nennst du den SPOT-Stand, gegen den du gebaut hast (Commit-Hash von `design/atelier`).
- **Widersprüche oder Lücken im SPOT** änderst du nicht selbst, du meldest sie im Bericht. Der Auftraggeber entscheidet und aktualisiert den SPOT.

## Arbeitsweise

- Branch `feature/living-glass-design` von `master`. Kleine, thematische Commits. Ein PR pro Phase aus `specs/06`, Phasen strikt in Reihenfolge 0 → 7.
- **Zuerst lesen, dann bauen:** vor jeder Phase die betroffenen Dateien vollständig lesen (Theme, `AppearanceProvider`, `AppShell`, Navigation, betroffene Features, Hooks, API-Typen).
- **Phase 0 ist Pflicht:** Erst Testinfrastruktur und Charakterisierungs-Tests der heutigen Funktionen anlegen, dann umbauen. Diese Tests dürfen danach nie rot werden.
- **Atomic Design**: `src/components/{atoms,molecules,organisms}`, Feature-Widgets in `src/features/<modul>/components`. Jede Datei hat < 200 Zeilen. Wiederverwenden statt duplizieren.
- **Keine Hex-, rgb- oder hsl-Werte in Komponenten.** Erlaubt sind nur MUI-Palette, Theme-Werte und `var(--fh-*)`. Prüfen mit `node design/atelier/tools/no-raw-colors.mjs src/components src/features`.
- **Keine neuen Runtime-Abhängigkeiten** außer `@fontsource/instrument-serif`, `@fontsource-variable/nunito-sans`, `@fontsource/caveat`. Dev-Abhängigkeiten für Tests (Vitest, Testing Library, Playwright, axe, lhci) sind erlaubt.
- **Schriften lokal**, kein Google-Fonts-CDN.
- **Nichts erfinden:** Jedes UI-Element zeigt echte Daten aus den vorhandenen Hooks. Ohne Datenquelle wird ein Element ausgeblendet. Das gilt z. B. für „Mitnehmen“-Chips, „Unterwegs“, „Alle Zutaten da“ und „Miriam fährt …“, solange die Daten das nicht hergeben. Keine Platzhalter-Texte in Produktion.
- Atelier ist ein **zusätzliches Preset** (`atelier`). Die alten Presets bleiben lauffähig. Neue Layouts (Dashboard, Shell, Wand) werden per `presetId === 'atelier'` gewählt, damit jederzeit ein Rollback möglich ist. Am Ende (Phase 7) wird Atelier Standard, inklusive einmaliger Migration bestehender `current`-Nutzer laut `specs/06`.

## Was du nicht ändern darfst

- PHP-API, Endpunkte, Payloads, DB-Schema. **Einzige Ausnahme:** Validiert das Backend Präferenz-Karten-IDs per Whitelist, ergänze `MEMORIES` (Dashboard) sowie `MEALS` und `SHOPPING` (Wand) rückwärtskompatibel und mit Smoke-Test.
- React-Query-Keys, Mutations, Fehlerbehandlung, Rollen- und Rechte-Logik (ADMIN-only, Kinderprofile, Freigabe-Links)
- Routen und Deep-Links, PWA/Service Worker, Push/Erinnerungen, Wake-Lock, Wand-Zeitplan, Nacht-Override, Idle-Wandmodus, Ruhezeiten
- Gespeicherte Mitgliedsfarben in der DB. Die Darstellung erfolgt über `resolveMemberColor()` (Mapping in den Tokens).

## Umsetzungsschwerpunkte (Details in den Specs)

1. **Theme-Fundament** (`specs/06` Phase 1):
   - Preset registrieren, `atelierComponents`-Overrides für alle MUI-Komponenten (`specs/02 §1`), CSS-Schicht `atelier.css`
   - im `AppearanceProvider` neue `data-familyhub-*`-Attribute: `resolved`, `perf`, `motion`, `hand`
2. **Szene + Glas mit Fallback:**
   - Szene genau einmal pro Seite
   - Glas = `backdrop-filter` blur 22 mit Fallback auf deckendes `elevated` bei `@supports not`, `perf=lite` (Raspberry Pi automatisch), `prefers-reduced-transparency` und Nacht
3. **Shell:**
   - Desktop `AppSidebar` 288 px mit Gruppen und Zählern
   - Tablet/Wand `AppRail`
   - Mobile schwebende `AppTabBar` (Heute · Kalender · + · Aufgaben · Mehr) mit `QuickCreateSheet` auf die bestehenden Dialoge
   - Profilmenü in die Sidebar-Kachel (alle Menüpunkte bleiben)
4. **Übersicht:**
   - Tagesband „Heute im Haus“ + „Als Nächstes“, dazu die Karten aus `specs/02 §6`, mit exakt den dort genannten Datenregeln
   - Präferenzen für Kartenauswahl und Reihenfolge bleiben maßgeblich
5. **Wandmodus:** Layout aus Referenz `02`, Nacht aus `05`. Alle Wand-Hooks bleiben unverändert.
6. **Alle übrigen Seiten:** Seitenvorlage + Molekül-Bausteine (`specs/02 §8`). Bestehende Feature-Komponenten umstylen, nicht neu erfinden.
7. **Abend/Nacht, Motion** (`specs/04`) inkl. Reduced Motion, **A11y** (`specs/05`), **Performance** (`specs/03 §5`)

## Qualitätsanspruch „wasserdicht“

- TypeScript strikt, kein `any`, kein `@ts-ignore`, keine ESLint-Ausnahmen ohne Kommentar mit Begründung
- Jede Komponente deckt die Zustände **Laden** (Skeleton in Zielhöhe), **Leer** (freundlicher Text + Aktion) und **Fehler** (beruhigender Text + „Erneut versuchen“) ab
- Grenzfälle aus `specs/03 §6`: lange Namen, viele Mitglieder, Überlappungen, keine Kinder, 200 % Zoom, Hoch-/Querformat
- Zeitlogik: ein zentraler `useNow(30_000)`, Zeitzone `Europe/Berlin` laut bestehender Logik, Tageswechsel um Mitternacht ohne Reload. Tests mit gemockter Uhr (inkl. Sommer-/Winterzeit-Umstellung).
- Externe Links (Route) immer mit `rel="noopener noreferrer"` und `encodeURIComponent`. Keine Nutzereingaben ungefiltert in `dangerouslySetInnerHTML`.
- **Abnahme:** Alle Punkte in `specs/07` (A1–A11 automatisch, B–E manuell) erfüllen und im PR mit Nachweisen belegen: Screenshots in denselben Viewports wie die Referenzen, Testläufe, Messwerte.

## Vorgehen bei Unklarheit

- Fehlt eine Datenquelle für ein Element: **ausblenden** und im PR unter „Offene Punkte“ notieren. Nicht faken.
- Widersprechen sich Referenzbild und Spec: Bei Datenregeln und A11y gilt die Spec, bei Optik das Referenzbild. Notieren.
- Würde eine Anforderung eine bestehende Funktion brechen: Funktion erhalten, Design anpassen, notieren.

## Ergebnis jeder Phase

Kurzer Bericht mit:
1. Was wurde gebaut (Dateien)
2. Screenshots (hell/dunkel, Desktop/Tablet/Mobile)
3. Testergebnisse (A-Gates)
4. Offene Punkte und Fragen

Erst nach Freigabe durch den Product Owner folgt die nächste Phase. **Nicht deployen** ohne ausdrückliches Go.
