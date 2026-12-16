# 08 · Login „Willkommen zuhause!“

**Verbindlich:** `reference/08–12` und `ansicht.html#login`. Maßreferenz: `mockups-source/login.html` (Parameter `?scheme=dark`, `?sel=none`, `?err=1`).
Ziel: Die Login-Seite sieht auf 1920 × 1080, 800 × 1280 und 390 × 844 pixelnah wie die Referenzen aus.

## 1. Was bleibt (nicht anfassen)

- **Bleibt unverändert:**
  - Die gesamte Login-**Logik**: `useAuthProfiles`, `useLogin`, `AuthGate`, `authApi.ts`, CSRF, Weiterleitung über `location.state.from`, Fehlertexte aus `ApiError`.
  - API und DB: keine neuen Felder, keine neuen Endpunkte.
  - Das Verhalten „nur 1 Profil → automatisch ausgewählt“.
  - Beim Profilwechsel werden Secret und Fehler zurückgesetzt.
  - `requiresSecret = false` → **kein** Passwortfeld, nur der Button.
  - Kinder (`CHILD`) geben eine **PIN** ein (`inputMode="numeric"`, `maxLength 8`), Erwachsene ein Passwort (`maxLength 128`). Für das Feld gilt Abschnitt 8 (`SecretField`).
  - `OpenSourceNotice` (AGPL-Hinweis) bleibt sichtbar.
- **Wird ersetzt:** nur Darstellung und Aufbau von `LoginPage`, `ProfileSelector` und `LoginCard`.
- **Neue Komponenten:** in `src/features/auth/components/` (siehe Abschnitt 6).

## 2. Aufbau

| Bereich | Desktop ≥ 1100 px | Tablet 600–1099 px | Mobile < 600 px |
|---|---|---|---|
| Hintergrund | `AtelierScene` + Login-Landschaft (SVG) | gleich | Landschaft 34 vh |
| Panel | Glas, max. 1180 px, zentriert, Radius 34, Padding 34/48/26 | volle Breite − 28 px Rand, oben ausgerichtet | volle Breite − 16 px, Radius 30 |
| Kopf | Logo + Wortmarke links; Zweig + Sonne (abends Mond) mittig oben | Doodles rechts oben | Logo zentriert, gestapelt; keine Doodles |
| Titel | Eyebrow-Datum · „Willkommen *zuhause!*“ 76 px · „Wer ist heute dabei?“ 21 px | 58 px | 36 px · „Wer bist du?“ |
| Profile | 1 Reihe Karten 172 px, Abstand 20 | Raster, umbrechend (3 + 2), Karten 182 px | **Karussell**: Mitte groß (132 px), Nachbarn angeschnitten, Pfeile, Punkte |
| Anmelden | Innenfläche 560 px: Label, Feld + Auge, Button 420 × 62 | max. 560 px | ohne Innenfläche, Button volle Breite 58 px |
| Feature-Leiste | 3 Kacheln (statischer Text) | ausgeblendet | ausgeblendet |
| Rechtliches | `OpenSourceNotice` klein unten | gleich | gleich |

- Bei mehr als 5 Profilen bricht die Reihe auf dem Desktop um (max. 5 pro Reihe, zentriert).
- Die Seite darf auf kleinen Höhen scrollen. Das Panel wird nie abgeschnitten.

## 3. Elemente im Detail

- **Datum:** aktuelles Datum, `Intl.DateTimeFormat('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })`, Eyebrow mit 0,3 em Laufweite.
- **Titel:** „Willkommen“ in Instrument Serif, „zuhause!“ in Caveat 600, `clay.700` (abends `#E2A98C`). Darunter der Pinsel-Unterstrich (`assets/doodles/squiggle-underline.svg`).
- **Untertitel:**
  - Tag: „Wer ist heute dabei?“
  - Abend (dark/night): „Schön, dass ihr da seid. Wer ist dabei?“
  - Mobile: „Wer bist du?“
- **Profilkarte:**
  - Innenfläche `rgba(255,255,255,.55)`, Radius 26.
  - **Avatar:**
    - 118 px (Mobile 132), Kürzel per `getInitials`, weiß 700.
    - Hintergrund: Familienfarbe aus `resolveMemberColor(profile.color).avatar` als weicher Kugelverlauf (`radial-gradient` hell oben links → Farbe → 20 % dunkler).
    - 5 px weißer Ring.
  - Darunter der Vorname in 22 px 800 und ein **Rollen-Symbol** (38 px Kreis):
    - `ADMIN` = Bildschirm
    - `PARENT` = Herz
    - `CHILD` = Stern
    - Die Rolle steht als Text im `aria-label` und im Tooltip.
  - **Keine Fotos und keine persönlichen Symbole** (es gibt dafür keine Daten, Regel 7).
- **Gewählt:**
  - Rand 2 px `#6F9A7E`, Fläche Salbei-getönt, Halo 6 px, 4 px angehoben.
  - Check-Badge 38 px oben rechts (`#4F735D`, weißer Haken, weißer Ring).
  - Nicht gewählte Karten auf 78 % Deckkraft.
- **Passwortfeld:**
  - Pill 300 × 58, Punkte statt Zeichen (`SecretField`, siehe Abschnitt 8).
  - Label „Dein Passwort“ bzw. „Deine PIN“ mit Schloss-Icon.
  - Auge-Button 58 px schaltet zwischen verdeckt und lesbar um. `aria-pressed` und Label wechseln zwischen „Passwort anzeigen“ und „Passwort verbergen“.
  - **Keine festen 4 Slots:** Die Länge ist offen.
- **Button:** „Jetzt starten“ mit Pfeil-in-Tür-Icon, Salbei-Verlauf (`#5C8A6A → #345B43`), Text 20 px 800. Beim Laden: „Wird geöffnet …“, deaktiviert.
- **Feature-Leiste:**
  - „Unser Familien-Organizer“ (Termine · Aufgaben · Essen · Schule)
  - „Für die ganze Familie“ (Einfach · Übersichtlich · Gemeinsam)
  - „Zuhause & unterwegs“ (Desktop · Tablet · Wanddisplay · Mobile)
- **Landschaft (SVG, eine Datei):**
  - Drei bis vier Hügel-Ebenen aus Salbei-Tönen mit Nebelband.
  - Tannen und runde Bäume, eine kleine Hütte mit warm leuchtenden Fenstern.
  - Ein Zweig mit Butter-/Salbei-Blättern oben links.
  - Abends werden die Hügel dunkel (`night.*`) und die Fenster glühen.
  - Keine Fotos, keine Rastergrafik außer `grain.png`.
- **Kein Zahnrad:** Das Zahnrad aus dem KI-Entwurf entfällt, weil vor dem Login keine Einstellungen existieren.

## 4. Zustände

| Zustand | Darstellung |
|---|---|
| Laden der Profile | 5 Skelett-Karten (Pulse ruhig, 1,6 s) |
| Profile-Fehler | Leerzustand-Karte: „Die Familienprofile konnten nicht geladen werden.“ + [Erneut versuchen] (`refetch`) |
| Keine Profile | Leerzustand mit Sonne-Doodle: „Es wurden noch keine aktiven Familienprofile gefunden.“ |
| Nichts gewählt | Statt Feld: „Tippe zuerst auf dein Profil.“, Button deaktiviert (45 %) |
| Gewählt, ohne Secret | Nur der Button „Jetzt starten“ |
| Falsches Passwort | Feld-Rand `status.error`, Text darunter (`role="alert"`): Fehlermeldung der API, sonst „Das hat nicht gepasst. Versuch es nochmal.“; Fokus bleibt im Feld, Inhalt wird markiert |
| Laden | Button-Spinner + „Wird geöffnet …“, Karten und Feld gesperrt |
| Abend (dark/night) | wie Referenz 11; Glas dunkel, Mond statt Sonne |
| Leistungsmodus/Nacht | Glas deckend (Fallback aus `atelier.css`) |

## 5. Bedienung & Barrierefreiheit

- **Struktur:** Die Seite ist ein `<form>`. Die Profile bilden eine `role="radiogroup"` mit dem Label „Familienprofil auswählen“, jede Karte ist `role="radio"` mit `aria-checked`.
- **Tastatur:**
  - Pfeiltasten wechseln das Profil (Roving Tabindex), `Enter` springt ins Passwortfeld.
  - `Enter` im Feld sendet ab.
  - Nach der Profilwahl liegt der Fokus im Feld (`autoFocus` wie bisher).
- **Karussell (Mobile):** Wischen, Pfeile (44 px Trefferfläche) und Punkte. Ein Wischen wählt das Profil in der Mitte aus. Bei `prefers-reduced-motion` wird ohne Animation gewechselt.
- **Touch & Kontrast:** Alle Ziele ≥ 44 px, Fokus-Ring 3 px `focus.ring`. Die Kontraste sind wie in `specs/05`. Der Button-Text auf Verlauf liegt bei ≥ 4,5 : 1.

## 6. Komponenten (je < 200 Zeilen)

- `LoginPage.tsx`: Daten und Logik (bestehend), setzt nur die neuen Bausteine ein.
- `LoginScene.tsx`: Landschaft + Zweig (SVG, `aria-hidden`).
- `LoginHeader.tsx`: Logo, Doodles, Datum, Titel, Untertitel.
- `ProfilePicker.tsx`: wählt Reihe/Raster bzw. Karussell über `useMediaQuery`.
  - `ProfileCard.tsx`: Avatar, Name, Rollen-Symbol, Check.
  - `ProfileCarousel.tsx`: Mobile.
- `LoginCard.tsx`: Label, Feld, Auge, Fehler, Button (Props wie bisher).
- `LoginFeatureStrip.tsx`: 3 Kacheln, nur ≥ 1100 px.
- **Farben:** nur über Tokens/`--fh-*`, keine Hex-Werte in Komponenten (Ausnahme: das Landschafts-SVG nutzt die Token-Variablen).

## 7. Abnahme

- [ ] Screenshots 1920 × 1080, 800 × 1280 und 390 × 844 neben `reference/08–10`, dazu abends neben `11`.
- [ ] Login mit Passwort, PIN und ohne Secret funktioniert. Falsches Passwort zeigt den Fehler.
- [ ] Ein Profil (Auto-Auswahl) und 8 Profile (Umbruch, Karussell) sehen sauber aus.
- [ ] Nur Tastatur und NVDA: Auswahl, Eingabe und Absenden klappen.
- [ ] `npm run build` grün, `no-raw-colors` grün, keine Datei > 200 Zeilen.

## 8. Geheimfeld ohne Browser-Vorschläge · `SecretField` (freigegeben 15.12.2026)

**Problem:** Beim Antippen eines Profils klappt der Browser eine Liste gespeicherter Passwörter auf, auch von anderen Seiten. Sie verdeckt die Profile.
**Soll:** Profil antippen, Feld ist bereit, nichts klappt auf. Das Aussehen bleibt exakt wie in `reference/08–12`.

- **Ein gemeinsames Feld** `SecretField` für `LoginCard`, `MemberDialog` (PIN), `FamilyStep` (PIN und Passwort) und `GoogleSetupDialog`.
- **Technik:** Textfeld mit verdeckten Zeichen (`-webkit-text-security: disc`), dazu `autocomplete="off"`, `spellcheck="false"`, `autocapitalize="off"`. Kann ein Browser das Verdecken nicht (`CSS.supports`), bleibt `type="password"`.
- **Ungetestet:** Codex prüft diesen Weg zuerst in Brave, Chrome und Edge mit gespeicherten Passwörtern und mit einem Screenreader. Klappt er nicht oder wird das Passwort vorgelesen: nicht weiterbauen, sondern auf der Trello-Karte melden.
- **Bewusste Folge (freigegeben):** Der Browser speichert das FamilyHub-Passwort nicht mehr. Die Sitzung bleibt wie bisher bestehen.

**Abnahme:**

- [ ] Bei keinem Profil klappt etwas auf, auch nicht beim zweiten Klick ins Feld. Das gilt in allen genannten Formularen.
- [ ] Das Passwort ist nur über das Auge im Klartext zu sehen und wird nicht vorgelesen.
- [ ] Enter, Fehlermeldung mit markiertem Inhalt und Ziffern-Tastatur für Kinder funktionieren weiter.
