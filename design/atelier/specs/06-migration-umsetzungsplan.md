# 06 · Migration & Umsetzungsplan

> **Seit 17.12.2026 überholt:** „Klassisch“ und „Morgenruhe“ sind entfernt, Atelier ist das einzige Design. Alles zu Presets, Umschalter und Rückweg gilt nicht mehr. Das Theme liegt in `src/theme/atelier/atelierPreset.ts`.

**Branch:** `feature/living-glass-design` (von `master`).

**Prinzip:**
- Atelier kommt als **zusätzliches Theme-Preset**. Am Ende wird es Standard.
- Die alten Presets (`current`, `morgenruhe`) bleiben wählbar und dienen als Rückfallebene.
- Kein Backend-Umbau, keine Datenbank-Migration.
- Jede Phase endet grün: `npm run build`, neue Tests, visuelle Checks.

## Phase 0 – Absicherung (vor jeder Designänderung)

1. Frontend-Testinfrastruktur ergänzen (existiert bisher nicht):
   - `vitest` + `@testing-library/react` + `@testing-library/user-event` + `jsdom` → `npm run test`
   - `@playwright/test` + `@axe-core/playwright` → `npm run test:e2e`
2. **Charakterisierungs-Tests** für das bestehende Verhalten (Kern-Flows) schreiben, **bevor** umgebaut wird:
   - Login / Profilwahl
   - Navigation inkl. Rollenfilter (Administration nur für ADMIN)
   - Aufgabe abhaken
   - Einkaufsartikel hinzufügen/abhaken
   - Termin anlegen/bearbeiten
   - Notiz anlegen
   - Dashboard-Kartenauswahl/Reihenfolge aus Präferenzen
   - Wandmodus: Nachtzeitplan, Override, Idle-Rückkehr
3. Testdaten: vorhandene Showcase-Fixtures (`?showcase=1`, `wallShowcase.ts`) zu einem **Demo-Datensatz** erweitern, der exakt den Referenzbildern entspricht:
   - Familie: Jonas, Miriam, Paul, Lina, Ida
   - Mi 9.12.2026, 15:42
   - alle Termine, Aufgaben usw. wie in `reference/`

   Dazu kommt ein Uhr-Mock (`?now=2026-12-09T15:42`, nur DEV/Test).
4. CI: `quality.yml` um die Jobs `test` und `e2e` (Playwright, Chromium) erweitern.

## Phase 1 – Fundament (keine sichtbare Änderung für Bestandsnutzer)

1. Fonts installieren: `@fontsource/instrument-serif`, `@fontsource-variable/nunito-sans`, `@fontsource/caveat`. Import in `main.tsx`, nur Latin.
2. Tokens:
   - `tokens/atelier.tokens.json` → `src/theme/atelier/atelierTokens.ts` (typisiert, `as const`)
   - `tokens/atelier.preset.ts` → `src/theme/presets/atelier.ts`
   - in `presets/index.ts` und `appTheme.ts` registrieren
3. `ThemePreset` minimal erweitern: optional `typography.displayFamily`, `typography.handFamily`, `components?: (preset) => ThemeOptions['components']`. Damit bleiben alte Presets unberührt.
4. `createFamilyHubTheme`: bei Atelier `atelierComponents` einmischen (siehe `02 §1`), Typo-Varianten `h1–h4` → Display.
5. `tokens/atelier.css` → `src/styles/atelier.css`, Import nach `styles.css`.
6. `AppearanceProvider` erweitern (abwärtskompatibel):
   - `data-familyhub-resolved` (`light|dark|night`, `system` per `matchMedia` live aufgelöst)
   - `data-familyhub-perf` (`full|lite`, Auto-Erkennung + Override `localStorage 'familyhub:perf'`)
   - `data-familyhub-motion`, `data-familyhub-hand` (Einstellungen)
7. Assets nach `public/`:
   - `favicon.svg`
   - `icons/*.png`
   - `atelier/grain.png`
   - Doodles als **React-Komponenten** (inline SVG), nicht als `<img>`, damit `currentColor` und Zeichen-Animation funktionieren
8. Member-Farben: `resolveMemberColor(storedHex)` in `src/theme/memberPalette.ts`
   - Treffer in `member.legacyMap` → Atelier-Eintrag
   - sonst nächste Farbe per Farbton-Distanz (HSL)
   - **Die gespeicherte DB-Farbe wird nie überschrieben.** Nur im `MemberDialog` (Atelier aktiv) werden die 8 Atelier-Farben zur Auswahl angeboten; speichern tut erst der Nutzer.

## Phase 2 – Atome & Moleküle

Komponenten aus `02 §2–3`, jeweils mit:
- Unit-Test (Rendering, A11y-Attribute, Zustände)
- Story-Seite: DEV-Route `/dev/atelier-board`, nur in DEV gebaut. Sie spiegelt `reference/07-komponentenboard.webp` und dient als visuelle Testseite.

## Phase 3 – Shell

- `AppShell`:
  - `useLayoutMode()`
  - Szene
  - `AppSidebar` / `AppRail` / `AppTabBar`
  - Header-Aktionen
  - Profilmenü in die Sidebar-Kachel verschieben (alle Menüpunkte und Dialoge bleiben funktionsgleich)
- `navigation.tsx`: `group`, `tab`, Zähler-Hooks. **Rollenfilter unverändert testen.**
- `QuickCreateSheet` verdrahtet die bestehenden Dialoge.

## Phase 4 – Übersicht (Referenz `01`, `03`)

- Neue Widgets laut `02 §6`.
- Die alten `*SummaryCard`s bleiben für andere Presets erhalten. `DashboardPage` wählt das Layout per Preset (`presetId === 'atelier' ? <AtelierDashboard/> : <ClassicDashboard/>`). Dadurch gibt es sofortigen Rollback ohne Codeänderung.
- Neue Karten-ID `MEMORIES` (+ Backend-Whitelist prüfen).

## Phase 5 – Wandmodus (Referenz `02`, `05`)

- Layout laut `02 §7`, neue Wand-Karten `MEALS`, `SHOPPING`.
- Nacht-Scheme, Wake-Lock, Zeitplan, Override, Ton und Idle-Rückkehr bleiben unverändert (Tests aus Phase 0 müssen grün bleiben).

## Phase 6 – Alle Module (Seitenvorlage, `02 §8`)

- Reihenfolge nach Nutzung:
  1. Kalender: eigene Spec **`specs/13-kalender.md`** mit Referenzen 33–38 (Vorrang vor `02 §8`)
  2. Aufgaben & Routinen: eigene Spec **`specs/12-aufgaben.md`** mit Referenzen 27–32 (Vorrang vor `02 §8`)
  3. Einkauf: eigene Spec **`specs/11-einkauf.md`** mit Referenzen 21–26 (Vorrang vor `02 §8`)
  4. Essensplan: eigene Spec **`specs/09-essensplan.md`** mit Referenzen 13–14 (Vorrang vor `02 §8`)
  5. Pinnwand: eigene Spec **`specs/10-pinnwand.md`** mit Referenzen 15–20 (Vorrang vor `02 §8`)
  6. Schule: eigene Spec **`specs/14-schule.md`** mit Referenzen 39–44 (Vorrang vor `02 §8`)
  7. Haushalt: eigene Spec **`specs/15-haushalt.md`** mit Referenzen 52–57 (Vorrang vor `02 §8`)
  8. Ziele: eigene Spec **`specs/16-ziele-schaetze.md`** mit Referenzen 58–63 (Vorrang vor `02 §8`)
  9. Schätze: ebenfalls **`specs/16-ziele-schaetze.md`**, gleicher Branch
  10. Erinnerungen: eigene Spec **`specs/17-erinnerungen.md`** mit Referenzen 64–69 (Vorrang vor `02 §8`)
  11. Familie & Einstellungen: eigene Spec **`specs/18-familie-einstellungen.md`** mit Referenzen 70–75 (Vorrang vor `02 §8`)
  12. Listen: eigene Spec **`specs/19-listen.md`** mit Referenzen 76–80 (Vorrang vor `02 §8`)
  13. Hilfe: eigene Spec **`specs/20-hilfe-administration.md`** mit Referenzen 81–85 (Vorrang vor `02 §8`)
  14. Admin: ebenfalls **`specs/20-hilfe-administration.md`**, gleicher Branch
  15. Setup/Join/Share: eigene Spec **`specs/21-haustuer.md`** mit Referenzen 86–90 (Vorrang vor `02 §8`) (der **Login** hat eine eigene Spec `specs/08-login.md` und wird ggf. separat auf `feature/atelier-login` gebaut: vorher fragen, ob er schon erledigt ist, nicht doppelt umsetzen)
  16. 404: ebenfalls **`specs/21-haustuer.md`**, gleicher Branch
- Pro Modul ein Commit. Danach muss gelten: keine Hex-Farben mehr in Komponenten, alle Zustände (leer, laden, Fehler) nach Board.

## Phase 7 – Abend/Nacht, Feinschliff, Standard setzen

1. Abend- und Nacht-Schemes gegen `reference/04–06` prüfen.
2. Motion laut `04`, Reduced Motion prüfen.
3. Raspberry-Pi-Test (`perf=lite` automatisch, Ziel-fps laut `03`).
4. **Standard setzen:**
   - `defaultThemePresetId = 'atelier'`
   - `index.html` `theme-color` = `#3F5E4C` (dunkel: `#151C18` per `media`)
   - PWA-Manifest-Icons auf `public/icons/*` umstellen (inkl. maskable)
5. **Bestandsnutzer:**
   - `readPresetId()` liefert bei gespeichertem `current` weiterhin `current`.
   - Damit alle das neue Design sehen, gibt es **einmalig** eine Migration: Ist `familyhub:theme-preset` = `current` **und** `familyhub:atelier-migrated` fehlt → auf `atelier` setzen und Flag schreiben.
   - In „Ansicht & Ruhezeiten“ bleibt „Klassisch“ wählbar (Rückweg für jeden Nutzer).
6. Changelog/Hilfe-Seite: kurzer Abschnitt „Neues Design ‚Atelier‘“.
7. Version auf `0.47.0` setzen (minor, kein Breaking Change).

## Rollback

- **Pro Nutzer:** in den Einstellungen das Preset „Klassisch“ wählen.
- **Global:** `defaultThemePresetId` zurück auf `current` (1 Zeile) und das Migrationsflag nicht mehr auswerten.
- Kein Datenverlust möglich, weil keine Daten migriert werden.

## Was sich NICHT ändern darf

- API-Aufrufe, Payloads, Query-Keys, Mutations, Fehlerbehandlung
- Rollen und Rechte (ADMIN-only-Bereiche, Kinderprofile, Freigaben)
- Routen und Deep-Links (`/memories/:eventId`, `/share/:token`, `/album-share/:token`, `/join`, `/wall?source=idle`)
- PWA/Service-Worker-Registrierung, Push/Reminder-Benachrichtigungen, Wake-Lock
- Präferenzen-Format (nur neue optionale IDs)
- Lizenz-/Open-Source-Hinweis (`OpenSourceNotice`), Deployment-Skripte
