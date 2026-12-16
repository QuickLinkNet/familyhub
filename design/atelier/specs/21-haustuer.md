# 21 · Die Haustür: Einrichtung, Handy verbinden, geteilte Alben, 404

Vom Product Owner am 16.12.2026 freigegeben (Bilder 86–90 und E1–E5 in Abschnitt 13). E6–E13 sind Detail-Vorschläge von Claude und gelten, solange der Product Owner nicht widerspricht.

**Verbindliche Bilder:**
- `reference/86-haustuer-desktop-1920x1080.webp`: Einrichtung, Schlüssel, Post, Alben und 404, hell und Abend
- `reference/87-haustuer-mobile-390x844.webp`: dieselben Seiten auf dem Handy
- `reference/88-haustuer-tablet-800x1280.webp`: dieselben Seiten auf dem Tablet
- `reference/89-haustuer-zustaende.webp`: erste Person, Fehler, abgelaufen, gesperrt, leer, Warten, kein Netz, 12 Personen
- `reference/90-haustuer-masse.webp`: **Maßreferenz**

**Mockup-Quellen:** `mockups-source/haustuer.html` (eine Datei für alle Breiten), `haustuer-404.html`, `haustuer-404-tablet.html`, `haustuer-404-mobile.html`, `haustuer-masse.html`. Gemeinsam: `haustuer.css`, `haustuer.js`.
Parameter: `?seite=setup|join|share|alben|warte|netz`, `&theme=dark`.

| Seite | Zustände |
|---|---|
| `setup` | `&s=1`, `&s=2`, `&s=3`, dazu `&state=erste\|fehler` (s=2), `lauf\|fehlg` (s=3), `viele` (nur das Haus mit 12 Personen) |
| `join` | `&state=drin\|iphone\|weg` |
| `share` | `&state=pin\|falsch\|sperre\|weg\|leer` |
| `alben` | `&state=pin\|falsch\|sperre\|weg\|leer\|album` |

Werte daraus ablesen, den Code nicht kopieren.
**Routen:** `/setup` · `src/features/setup/`, `/join` · `src/features/companion/`, `/share/:token` und `/album-share/:token` · `src/features/memories/`, `*` · `src/features/navigation/`. Dazu die Warteansichten in `SetupGate` und `AuthGate`.

## 0. Was bleibt

**Am Server ändert sich nichts.** Endpunkte, Prüfungen, Fristen und Fehlercodes bleiben.

- **Eingaben der Einrichtung** (`SetupInput`) bleiben gleich: Name, Sprache, Zeitzone, 1 bis 12 Personen.
- **Die Einrichtung meldet niemanden an.** Danach geht es wie heute zu `/`, also zum Login.
- `SetupGate` und `AuthGate` leiten weiter wie heute. Nur ihre Warte- und Fehleransicht ändert sich.
- `OpenSourceNotice` bleibt auf jeder Seite ohne Navigation sichtbar.
- **Der Login** (Spec 08) ändert sich nicht. Das Haus ersetzt dort **nicht** die kleine Hütte.
- `MemoryLightbox`, `MemoryMediaTile` und `MemoryMediaFilters` gehören zu Spec 17. Ist Spec 17 auf `master`, werden sie hier nur benutzt.

## 1. Ziel und Nutzungsszenario

- **Einrichtung:** Eine Familie ist in unter fünf Minuten startklar und freut sich dabei.
- **Handy verbinden:** QR-Code scannen, einmal tippen, fertig.
- **Geteilte Alben:** Oma öffnet einen Link und sieht Fotos. Sie kennt FamilyHub nicht.
- **404:** Nie eine Sackgasse.

## 2. Informationsarchitektur

```
/setup        Schritt 1 Zuhause → 2 Familie → 3 Einziehen → Login
/join         Schlüssel → „Du bist drin!“ → Übersicht
/share/…      Post mit PIN → Album
/album-share/… Post mit PIN → Alben → Album (Zurück: „Alle Alben“)
*             Wegweiser in der App-Hülle
```

- Der Schritt der Einrichtung steht **nicht** in der URL. Ein Neuladen beginnt von vorn, weil Passwörter nie gespeichert werden.
- „Zurück“ im Browser führt in der Einrichtung einen Schritt zurück, nicht von der Seite weg.
- Das gewählte Album im Familienalbum steht als `?album=<id>` in der URL, damit „Zurück“ zur Liste führt.
- Unbekannte Adressen gehen ohne Anmeldung wie heute zum Login.

## 3. Desktop-Aufbau (≥ 1101)

Referenz `86`, Maße `90`. Hintergrund ist die Landschaft aus Spec 08, ohne die kleine Hütte.

**Einrichtung:** links die Glaskarte 760 breit, Rand links 110, senkrecht zentriert, Innenabstand 32/44/26, Radius 34. Rechts das Haus 800 breit, 60 über dem unteren Rand.
- Kopf: Logo links, drei Schritte rechts (38 hoch). Titel 60, Satz 17,5, Felder 54, Hauptaktion 60.
- Ist die Karte höher als das Fenster, steht sie oben mit 24 Abstand und die Seite rollt.

**Schlüssel, Post, Warten:** eine Karte 620 breit, mittig, Innenabstand 34/48/30, Titel 54, Bild 260 bzw. 240, Aktion in voller Breite.

**Album:** Rand 110, Titelfläche 360 hoch mit Papierabzug 300, Titel 70. Filter 44, Fotos in sechs Spalten, Abstand 14.
**Alben:** Papierabzüge in vier Spalten, Abstand 38/40, Titel in Caveat 29, darunter Datum und Anzahl.

**404:** in der App-Hülle mit Navigation. Eine Fläche mit Radius 34, Titel 92, rechts der Wegweiser mit 80 % der Höhe.

## 4. Tablet- und Mobile-Aufbau

**Tablet 601–1100 (Referenz `88`):** Das Haus steht oben mittig (440 breit, im Schritt Familie 280), die Karte unten mit Rand 28. Alben dreispaltig, Fotos vierspaltig. Der Wegweiser steht unter dem Text.

**Mobile ≤ 600 (Referenz `87`):**
- Karte mit Rand 8, Radius 30, ohne Logo. Die Schritte sind drei Striche, 6 hoch. Titel 38, Felder 50, Aktion 54.
- **Schritt Familie:** statt der Zeilen eine Reihe Kugeln 44 mit „+“. Darunter nur die gewählte Person.
- Haus: 270 · 130 · 220 breit in Schritt 1 · 2 · 3.
- **Tastatur offen:** Das Haus weicht, das Feld mit Fokus bleibt sichtbar.
- Bei 360 × 640 rollt die Seite. Nichts wird abgeschnitten.
- Alben und Fotos zweispaltig. Das Datum unter einem Album ohne Jahr, außer zwei Alben liegen sonst gleich.

## 5. Abend- und Nachtmodus

- **Abend (`semantic.dark`):** dunkle Hügel, dunkler Putz, warme Fenster. Titelbilder und Fotos leicht abgedunkelt, in der Lightbox nicht.
- **Nacht (`semantic.night`):** kein Blur, kein Schatten, kein Rauch, gedimmte Fenster.
- Die Seiten ohne Anmeldung folgen der Einstellung des Geräts (`prefers-color-scheme`).
- Kontraste ≥ 4,5 : 1 für Text, ≥ 3 : 1 für Rahmen, Symbole und große Schrift.

## 6. Komponentenliste (je < 200 Zeilen, lesbar formatiert)

| Komponente | Ebene | Aufgabe | Ersetzt |
|---|---|---|---|
| `DoorScene` | organism | Landschaft ohne Hütte, `ruhig` für Alben | nutzt die Bausteine aus `LoginScene` |
| `FamilyHouse` | organism | Haus aus Personen, Name, Auswahl, Tür | – |
| `DoorCard` | template | Glaskarte mit Logo und Lizenzhinweis | `Centered` (viermal) |
| `DoorTitle` | atom | Titel mit handschriftlichem Wort | – |
| `SetupSteps` | molecule | drei Schritte bzw. Striche | `Stepper` |
| `MemberRow`, `MemberForm`, `MemberStrip` | molecule | Person als Zeile, Formular, Kugelreihe | Karten in `FamilyStep` |
| `ColorPicker` | molecule | acht Farben als Radiogruppe, gemeinsam mit Spec 18 | – |
| `SetupSummary` | organism | Zusammenfassung | `SummaryStep` |
| `KeyPicture`, `LetterPicture`, `SignpostPicture` | atom | Zeichnungen (SVG) | – |
| `JoinKey`, `JoinDone`, `JoinExpired` | organism | drei Ansichten | `JoinPage`, `MobileSetupSuccess` |
| `SharePinCard`, `ShareGone` | organism | PIN und „nicht mehr da“ für beide Freigaben | doppelter Code in beiden Share-Seiten |
| `SharedAlbum`, `SharedAlbumGrid` | organism | Album, Liste | beide Share-Seiten |
| `GateMessage` | molecule | „Einen Moment …“, „keiner auf“ | beide Gates |

Logik in Hooks: `useSetupDraft` (Schritte, Prüfung, Absenden), `useSharePin`, `useCountdown`. Gibt es eine Komponente schon aus einer anderen Spec, wird sie benutzt, nicht neu gebaut.

## 7. Das Haus

Das Haus entsteht nur aus den Eingaben und ist reine Dekoration (`aria-hidden`).

- **12 Plätze:** zwei Fenster unten, drei je Stockwerk, eins im Giebel. Reihenfolge: unten links, unten rechts, dann je Stockwerk von links nach rechts, zuletzt der Giebel.
- **Stockwerke:** 1 bis 5 Personen eins, 6 bis 8 zwei, 9 bis 12 drei.
- **Fenster:** leer ist grau. Mit Person: warmes Licht, Vorhang in ihrer Farbe, Kugel mit Anfangsbuchstabe. Das Fenster geht an, sobald der Name zwei Zeichen hat. Die gerade geöffnete Person hat einen grünen Rahmen.
- **Schild:** zeigt den Namen beim Tippen sofort. Lange Namen werden kleiner, ab 28 Zeichen mit „…“ gekürzt. Leer: Schild ohne Text.
- **Rauch** steigt auf, sobald jemand eingezogen ist. **Die Tür** steht in Schritt 3 offen.
- **Bewegung:** Licht 240 ms, neues Stockwerk 320 ms, Tür 400 ms, Rauch ruhig und nur hier. Bei `prefers-reduced-motion` und `lite` ohne Bewegung.

## 8. Einrichtung

**Schritt 1 · „Schön, dass ihr *einzieht!*“**
- Name eures Zuhauses: 2 bis 80 Zeichen, startet **leer** mit Platzhalter „Familie Sonnenberg“.
- Sprache: die vier heutigen Werte. Der Server bekommt weiter `de-DE`, `de-AT`, `de-CH`, `en-GB`.
- „Uhrzeit wie in“: durchsuchbare Auswahl aus `Intl.supportedValuesOf('timeZone')`, angezeigt als Stadt („Berlin“), bei gleichen Namen mit Region. Gesendet wird der IANA-Wert. Vorbelegt vom Gerät. Kennt der Browser die Liste nicht, bleibt ein Textfeld.

**Schritt 2 · „Wer *wohnt hier?*“**
- Immer nur eine Person ist offen. Fertige stehen als Zeile: Kugel, Name, Rolle, bei Kindern „mit PIN“ oder „ohne PIN“.
- **Die erste Person ist immer Admin.** Ihre Rolle ist fest, sie hat keinen Papierkorb, darunter steht „Die erste Person verwaltet FamilyHub.“ So gibt es nie einen Haushalt ohne Admin. Weitere Admins sind möglich.
- Neue Personen starten als Kind mit der nächsten freien Farbe. Farben dürfen doppelt vorkommen.
- Erwachsene: Passwort 8 bis 128 Zeichen, Pflicht. Kinder: PIN 4 bis 8 Ziffern, freiwillig. Beide nutzen `SecretField` (Spec 08 §8). Ein Rollenwechsel zwischen Kind und Erwachsenem leert das Geheimnis.
- „Noch jemand“ prüft zuerst die offene Person. Bei 12 Personen fehlt der Knopf, stattdessen: „Das Haus ist voll.“
- **Entfernen** geht sofort, Toast 5 s mit Rückgängig.
- „Weiter“ öffnet die erste Person mit einem Fehler und setzt den Fokus ins Feld.

**Schritt 3 · „Alles bereit zum *Einziehen.*“**
- Drei Zeilen: Zuhause, Personen, Kalender (Personen + 1). „Ändern“ springt zum Schritt, die Eingaben bleiben.
- Satz: „Personen könnt ihr später ändern, Name, Sprache und Uhrzeit nicht. Schaut kurz drüber.“ Das stimmt heute genau so. Kommt eine Funktion dafür, wird der Satz angepasst.
- Hinweis: „Danach meldest du dich mit **deinem Passwort** an.“ Passwörter und PINs erscheinen hier nie.
- „Einziehen“ sendet einmal, der Knopf zeigt „Wird eingerichtet …“. Solange entfällt „Zurück“, auf dem Handy füllt der Knopf die ganze Breite (im Bild `89` noch daneben).
- **Schon eingerichtet (409):** zum Login mit Toast „FamilyHub ist schon eingerichtet.“

**Fehlertexte am Feld, nicht als Sammelmeldung:**

| Fall | Text |
|---|---|
| Name des Zuhauses zu kurz | „Bitte mindestens 2 Zeichen.“ |
| Name der Person zu kurz | „Bitte mindestens 2 Zeichen.“ |
| Passwort | „Das Passwort braucht mindestens 8 Zeichen.“ |
| PIN | „Die PIN braucht 4 bis 8 Ziffern.“ |
| Absenden gescheitert | „Das hat nicht geklappt. Eure Eingaben sind noch da.“ dazu der Text vom Server |

Geprüft wird beim Verlassen eines Feldes und bei „Weiter“, nicht beim ersten Zeichen.

## 9. Handy verbinden und geteilte Alben

**Schlüssel (`/join`)**
- „Hallo *Miriam!*“, Anhänger in der Profilfarbe mit Anfangsbuchstabe. Gerätename vorbelegt wie heute, höchstens 60 Zeichen.
- Frist aus `expiresAt`: „Gilt noch 8 Minuten und nur einmal“, unter einer Minute „Gilt noch kurz“. Bei 0 wechselt die Ansicht zu „nicht mehr“. Angesagt wird nur der Wechsel, nicht jede Minute.
- **„Du bist *drin!*“:** zwei freiwillige Schritte.
  - Als App öffnen: [Installieren], wenn `canInstall`, sonst der Hinweis aus `usePwaInstallation`. Erledigt: „Fertig“.
  - Erinnerungen: [Einschalten]. Blockiert, nicht unterstützt oder iPhone ohne Home-Bildschirm: Satz statt Knopf.
- **„Der Schlüssel passt *nicht mehr.*“** bei 410 und bei fehlendem Token.
- Das Token steht nie sichtbar auf der Seite und nie in der Konsole.

**Post (`/share`, `/album-share`)**
- „Post *für dich!*“ mit PIN-Feld. **Titel, Titelbild und Absender erscheinen nie vor der richtigen PIN.** Ohne PIN öffnet sich das Album direkt.
- Nur Ziffern, 4 bis 8, Enter sendet. Der Knopf ist ab 4 Ziffern aktiv. Nach einem Fehler bleibt der Fokus im Feld, der Inhalt ist markiert.
- Verlangt der Server später erneut die PIN (401 `SHARE_PIN_REQUIRED`), erscheint wieder das PIN-Feld, keine Fehlermeldung.
- **Fehlertext kommt vom Server**, auf beiden Seiten gleich. Heute zeigt `MemoryAlbumSharePage` auch bei der Sperre „PIN ist nicht korrekt“. Bei 429 ist der Knopf gesperrt, bis die PIN geändert wird.

**Album und Alben**
- Gast sieht „Nur ansehen“, keine Navigation, keine Verwaltung, kein Löschen, kein „Titelbild setzen“.
- Titelfläche ohne Titelbild: erstes Foto, sonst Verlauf aus `sage` und `clay`. Ohne Beschreibung entfällt die Zeile.
- Filter erscheint nur, wenn es Fotos **und** Videos gibt. Fotos laden `lazy`.
- Alben ohne Titelbild zeigen das Bild-Symbol auf Papier. Lange Titel mit „…“, voller Titel im Tooltip.
- `document.title` bleibt „FamilyHub“, damit der Albumname nicht im Verlauf steht. Die Seiten setzen `noindex`.

## 10. Zustände

| Zustand | So sieht es aus |
|---|---|
| App startet (`SetupGate`, `AuthGate`) | „Einen *Moment …*“, erst nach 300 ms, damit nichts blitzt |
| Nicht erreichbar | „Gerade macht *keiner auf.*“ + [Erneut versuchen] |
| Join oder Freigabe lädt | dieselbe Karte „Einen *Moment …*“ |
| Netzfehler bei Join oder Freigabe | „Gerade macht *keiner auf.*“, **nicht** „abgelaufen“ |
| Freigabe 410 oder unbekannt (404) | „Diese Post ist *nicht mehr da.*“ |
| Album leer | „Noch keine Fotos“ |
| Keine Alben | „Hier liegt noch kein Album.“ |
| Ein Album lädt nicht | Meldung unter dem Kopf + [Nochmal], „Alle Alben“ bleibt |
| 404 | „Hier wohnt *niemand.*“, Arme führen zu `/`, `/calendar`, `/help` |

**404:** [Zur Übersicht] ist die Hauptaktion. [Zurück] fehlt, wenn es keine vorige Seite gibt. In der Navigation ist nichts markiert.

## 11. Responsive Breakpoints, Tokens

| Breite | Einrichtung | Alben | Fotos | 404 |
|---|---|---|---|---|
| ≥ 1600 | Karte 760, Haus 800 | 4 | 6 | Text links, Wegweiser rechts |
| 1101–1599 | Karte 560–760, Haus füllt den Rest, überdeckt nie | 3 | 5 | wie oben, Titel 72 |
| 601–1100 | Haus oben, Karte unten | 3 | 4 | untereinander |
| ≤ 600 | Haus klein oben, Karte unten | 2 | 2 | untereinander |

Bei Breiten bis 1100 und weniger als 700 Höhe (Handy oder Tablet quer) entfällt das Haus, damit die Karte Platz hat.

**Neue Tokens** (nur in `src/theme/`, für hell, Abend und Nacht): `house.wall`, `house.wallShade`, `house.roof`, `house.roofShade`, `house.frame`, `house.glassDark`, `house.glassLight`, `house.wood`. Werte aus `haustuer.css` (`--wall` bis `--wood`). Hügel und Nebel kommen aus den Tokens des Logins, alles andere aus vorhandenen.

## 12. Accessibility und Abnahme

- Jede Seite hat genau eine `h1`. Bei jedem Schritt- oder Ansichtswechsel geht der Fokus auf sie.
- Schritte als geordnete Liste mit `aria-current="step"`. Rolle und Farbe sind Radiogruppen mit Pfeiltasten. Farben haben Namen: See, Salbei, Ton, Taube, Stein, Pflaume, Butter, Rose.
- Kugeln nennen die Person: „Lina bearbeiten“, bei einem Fehler „Lina, Angaben fehlen“.
- Wegweiser-Arme sind echte Links und per Tastatur erreichbar. Alle anderen Zeichnungen `aria-hidden`.
- Touch 44 × 44, Tablet 52. Ausnahme: Farbfelder auf dem Handy 38 × 46, damit alle acht in eine Reihe passen.
- UI-Text min. 12,5 px.

**Checkliste:**
- [ ] **Referenzen:** Desktop neben `86`, Mobile neben `87`, Tablet neben `88`, Zustände neben `89`.
- [ ] Einrichtung mit 1, 5, 6, 8, 9 und 12 Personen. Haus, Schild und Karte überdecken sich nie, auch nicht bei 1280 × 720 und 1366 × 768.
- [ ] Erste Person: Rolle fest, nicht entfernbar. Ein Haushalt ohne Admin ist über die Oberfläche nicht möglich.
- [ ] Name mit 80 Zeichen, Zeitzone gesucht, Rollenwechsel leert das Geheimnis, Fehler in einer geschlossenen Person wird geöffnet.
- [ ] Absenden gescheitert: Eingaben sind noch da. Doppelklick sendet einmal. Danach Login mit dem neuen Passwort.
- [ ] Join: gültig, abgelaufen während die Seite offen ist, benutzt, ohne Token, ohne Netz. Android, iPhone, Desktop.
- [ ] Beide Freigaben: ohne PIN, mit PIN, falsch, gesperrt, abgelaufen, ohne Netz, leer.
- [ ] Vor der PIN steht nichts über das Album auf der Seite, auch nicht im Titel oder im DOM.
- [ ] Gast: keine Verwaltungs-Knöpfe, auch nicht in der Lightbox. Das gilt auch, wenn ein Familienmitglied angemeldet ist.
- [ ] 404 angemeldet und abgemeldet, mit und ohne vorige Seite.
- [ ] Nur Tastatur und Screenreader: Einrichtung komplett, Join, PIN.
- [ ] Lizenzhinweis auf jeder Seite ohne Navigation sichtbar, auch auf dem Handy in der Einrichtung (unter der Karte beim Rollen).
- [ ] **Test der Einrichtung nur mit einer leeren Testdatenbank**, nie mit echten Familiendaten.
- [ ] Abend und Nacht laut Abschnitt 5; `contrast-check` und `no-raw-colors.mjs` grün; alle Dateien < 200 Zeilen.
- [ ] Keine Änderung unter `api/`, keine neuen Dependencies. `npm run build` grün.

## 13. Entscheidungen

| # | Frage | Entscheidung | Stand |
|---|---|---|---|
| E1 | **Bild der Einrichtung.** | Ein Haus, jede Person bekommt ein Fenster. | freigegeben |
| E2 | **Erste Person.** | Immer Admin, nicht änderbar. | freigegeben |
| E3 | **Bild für das Handy.** | Ein Schlüssel mit dem eigenen Buchstaben. | freigegeben |
| E4 | **Bild für Freigaben.** | Post mit Siegel, danach Papierabzüge. Gäste sehen nur an. | freigegeben |
| E5 | **404.** | Ein Wegweiser, dessen Arme Links sind. | freigegeben |
| E6 | **Name startet leer.** | Statt „Unsere Familie“, weil er später nicht änderbar ist. | Vorschlag |
| E7 | **Zeitzone als Stadt.** | Suchbare Auswahl statt Technik-Eingabe. | Vorschlag |
| E8 | **Eine Person offen.** | Statt zwölf langer Formulare untereinander. | Vorschlag |
| E9 | **Neue Person ist Kind.** | Häufigster Fall nach den Eltern. | Vorschlag |
| E10 | **Countdown.** | Zeigt die echte Frist aus `expiresAt`. | Vorschlag |
| E11 | **Netzfehler getrennt.** | „Keiner auf“ statt fälschlich „abgelaufen“. | Vorschlag |
| E12 | **Album in der URL.** | `?album=<id>`, damit „Zurück“ funktioniert. | Vorschlag |
| E13 | **Hell und dunkel für Gäste.** | Folgt dem Gerät. | Vorschlag |
