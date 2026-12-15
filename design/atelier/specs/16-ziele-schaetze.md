# 16 · Ziele & Schätze

Vom Product Owner am 15.12.2026 freigegeben, ausdrücklich auch E1–E3 in Abschnitt 12. E4–E10 sind Detail-Vorschläge von Claude und gelten, solange der Product Owner nicht widerspricht.

**Verbindliche Bilder:**
- `reference/58-ziele-desktop-1920x1080.webp`: Ziele, oben hell als Jonas (Admin), unten Abend als Paul (Kind)
- `reference/59-schaetze-desktop-1920x1080.webp`: Schätze, oben hell als Jonas mit Hover auf „Eis essen gehen“, unten Abend als Paul
- `reference/60-ziele-schaetze-mobile-390x844.webp`: Ziele hell/Abend, Schätze hell/Abend (je 390 × 844 bei 2×)
- `reference/61-ziele-schaetze-tablet-800x1280.webp`: Ziele hell/Abend, Schätze hell/Abend
- `reference/62-ziele-schaetze-zustaende.webp`: Formulare, Bonus, Einlösen, Detail, geschafft, leer, Rückgängig, Laden, Fehler
- `reference/63-ziele-schaetze-masse.webp`: **Maßreferenz**

**Mockup-Quellen:** `mockups-source/sterne.html`, `sterne-tablet.html`, `sterne-mobile.html`, `sterne-masse.html`. Gemeinsam: `sterne.css`, `sterne.js`.
Parameter: `?seite=ziele|schaetze`, `&theme=dark`, `&as=paul`, `&fuer=Lina` (gewähltes Glas), `&state=form|detail|bonus|redeem|toast|done|empty|load|error` (`load` und `error` nur Mobile, Tablet nur Grundzustand).

Werte daraus ablesen, den Code nicht kopieren. Ausnahme: Landschaft (`land`, `PATHS`) und Glas (`jar`) werden als SVG übernommen, ihre Farben laufen über Tokens (E8).
**Routen:** `/goals` · `src/features/goals/` und `/rewards` · `src/features/rewards/`.

## 0. Was bleibt (nicht anfassen)

- **Daten und API:** `familyGoalApi.ts`, `rewardApi.ts`, die Typen, die Datenbank, beide PHP-Services und alle Endpunkte bleiben unverändert. Neu im Frontend ist nur das verzögerte Senden (E2). `contributeToFamilyGoal` kann `amount` schon heute.
- **Ziele:** `{ activeGoals, completedGoals, activity }`.
  - Höchstens **6 aktive** Ziele. Reihenfolge vom Server: frühester Termin zuerst, Ziele ohne Termin danach.
  - `completedGoals` = die 8 letzten, `activity` = die 30 letzten Beiträge.
  - Titel 2–100, Beschreibung ≤ 500, Schritte 2–100, Beitrag 1–10. Der Server kürzt einen Beitrag auf den Rest.
  - Erreichte Ziele sind nicht mehr änderbar. Die Schrittzahl darf nicht unter den Fortschritt fallen.
- **Schätze:** `{ balances, rewards, activity }`.
  - Belohnungen nach Preis aufsteigend, `activity` = die 40 letzten Einträge.
  - Name 2–80, Beschreibung ≤ 500, Preis 1–10000. Bonus 1–500, Grund 2–160.
  - **Belohnungen lassen sich nicht bearbeiten** (kein Endpunkt), nur anlegen und entfernen. Frühere Einlösungen bleiben im Sternenbuch.
- **Rechte (Server prüft):** Anlegen, ändern, löschen und Bonus nur `ADMIN` und `PARENT`. Schritte eintragen: alle. Einlösen: Kinder nur für sich, Erwachsene für jedes aktive Mitglied.
- **Andere Stellen:** Karten auf der Übersicht, `StarsPanel` (Spec 12) und Wand bleiben. Alle Fehlertexte des Servers bleiben.

## 1. Ziel und Nutzungsszenario

Die Seiten beantworten in **zwei Sekunden**: *Wie weit sind wir zusammen?* und *Wofür reichen meine Sterne?*

- **Alle:** nach dem Spaziergang „Schritt geschafft“ tippen und sehen, wie die Figur weiterzieht.
- **Kind:** eigenes Glas ansehen, Wunsch einlösen oder weiter sparen.
- **Eltern:** Ziele und Wünsche anlegen, Überraschungs-Sterne schenken.

## 2. Informationsarchitektur

```
/goals
├─ Kopf: „Familienziele · 4 unterwegs · 14 Schritte diese Woche“
│        „Was schaffen wir zusammen?“            [Neues Ziel] (Erwachsene)
├─ Weg: das erste aktive Ziel als Landschaft + [Schritt geschafft] [Stift]
├─ Karten: übrige Ziele mit [+1] · „Neues Ziel – noch n von 6 frei“ (Erwachsene)
└─ Rechts: Diese Woche · Zuletzt · Schon geschafft

/rewards
├─ Kopf: „Schätze · Mittwoch, 9. Dezember“ · „Worauf sparen wir?“
│        Erwachsene: Eltern-Stände · [Bonus] · [Belohnung] – Kind: „★ 42 Sterne · noch 8 bis 🎬“
├─ Gläser: ein Glas je Kind (Auswahl, steuert das Regal)
├─ Wunschregal: alle Belohnungen, nach Preis
└─ Rechts: Sternenbuch
```

- **Diese Woche** = Summe der letzten 7 Tage aus `activity`. Liegen alle 30 Einträge in den 7 Tagen, steht „30+“.
- **Gewähltes Glas** steht in der URL (`?fuer=`). Vorauswahl: Kind = man selbst, Erwachsene = erstes Kind in der Familien-Reihenfolge.

## 3. Desktop-Aufbau (≥ 1200)

Referenz `58`, `59`, Maße `63`. Sidebar 288 · Abstand 28 · Kopf 92 · Abstand 22. Darunter `1fr` (1144) + rechts 380, Abstand 24. **Keine Filterleiste** auf beiden Seiten.

### Ziele
- **Weg (Glas, Höhe füllt, 702):** Landschaft bis an den Rand, darunter Fuß 116: Eyebrow „Unser Ziel bis 20. Dez“ (ohne Termin „Unser Ziel“), Titel Instrument Serif 36, Beschreibung eine Zeile, „7/10“ 46 mit „noch 3 Schritte“, „Schritt geschafft“ 52, Stift 52.
- **Karten:** 4 Spalten, Höhe 190. Bei mehr als 3 weiteren Zielen brechen sie in eine zweite Reihe um, die Seite scrollt, der Weg behält mindestens 520 Höhe.
- **Rechts:** „Diese Woche“ (Summe 50, Säulen je Mitglied, 100 % = höchster Wert, keine Rangfolge), „Zuletzt“ (5), „Schon geschafft“ (3 Medaillen 58, neueste zuerst; „Alle ansehen“ ab 4).

### Schätze
- **Gläser:** 3 Spalten, Höhe 162, Glas 112 × 136, Zahl Instrument Serif 50. Bei 1–2 Kindern entsprechend weniger Spalten, ab 4 wischbar. Ohne Kinder in der Familie stehen dort die Erwachsenen.
- **Wunschregal (Glas, Höhe füllt, 730):** Bretter mit je 4 Plätzen, Symbol 98, Brett 18, Preisschild 28. Kopf rechts „Paul hat 42 Sterne, das reicht für 4 Wünsche“ / „… einen Wunsch“ / „Ida spart auf 📚 Extra Vorlesezeit“. Ab der dritten Reihe scrollt das Regal in der Karte.
- **Sternenbuch:** Höhe füllt, scrollt, zeigt alle gelieferten Einträge.

## 4. Tablet- und Mobile-Aufbau

**Tablet 600–1199 (Referenz `61`):** eine Spalte, Rand 28, Titel 40, Kopf-Knöpfe 52.
- Ziele: Weg 327 hoch + Fuß 100 (ohne Beschreibung), Karten 2 Spalten, „Diese Woche“ und „Schon geschafft“ nebeneinander, dann „Zuletzt“.
- Schätze: Gläser hochkant, Regal 4 Plätze je Brett (Symbol 66), Entfernen 44 immer sichtbar (Erwachsene), dann Sternenbuch, zum Schluss die Eltern-Stände.

**Mobile < 600 (Referenz `60`):**
- Ziele: Weg 259 hoch, Fuß mit Titel 25 und Knopf in voller Breite (50), kein Stift. Karten 1 Spalte, min. 105, ohne Avatare. Danach „Diese Woche“, „Zuletzt“, „Schon geschafft“ (beim Scrollen).
- Schätze: 3 Gläser nebeneinander (113 breit, Glas 66 × 80, nur Symbol des nächsten Wunsches), Regal mit 2 Plätzen je Brett ohne Kopfzeile, dann Sternenbuch und für Erwachsene die Eltern-Stände. Bonus = Stern-Knopf 44 oben rechts (Erwachsene), die Sterne-Pille für Kinder entfällt.
- **Neu** nur über das globale Plus (`QuickCreateSheet` → „Familienziel“, „Belohnung“, nur Erwachsene).
- Bearbeiten, Löschen, Entfernen laufen über das **Detail-Sheet**.

## 5. Abend- und Nachtmodus

- **Abend (`semantic.dark`):** Mond statt Sonne, dunkle Hügel, Licht im Hausfenster, gegangener Weg in der `night`-Farbe, Ziel mit warmem Schein. Regalbretter dunkler, Lichtschein hinter erreichbaren Wünschen gedämpft.
- **Nacht (`semantic.night`, Tablet):** wie Abend, **kein Blur**, kein Schein, keine Schatten.
- Kontraste ≥ 4,5 : 1 für Text (auch Zahlen auf Trittsteinen und Preisschildern), ≥ 3 : 1 für Knöpfe und Weg (`tools/contrast-check.mjs`).

## 6. Komponentenliste (je < 200 Zeilen, lesbar formatiert)

| Komponente | Ebene | Aufgabe | Ersetzt |
|---|---|---|---|
| `useGoalsView` | hook | Hauptziel, übrige Ziele, Wochensumme, wartende Schritte | Logik in `FamilyGoalsPage` |
| `GoalTrail` | organism | Landschaft, Weg, Trittsteine, Figur, Ziel, Konfetti | grüner Hero |
| `GoalLandscape` | atom | SVG der Landschaft, zwei Formate (E8) | – |
| `GoalHero` | organism | `GoalTrail` + Fuß mit Titel, Zahl, Knöpfen | – |
| `GoalCard` | molecule | Symbol, Titel, Wellenlinie, „3 von 8“, Avatare, [+1] | `FamilyGoalCard`, `GoalProgress` |
| `WeekStepsCard`, `GoalActivityCard`, `GoalMedalsCard` | molecule | rechte Spalte | `GoalHighlights` |
| `GoalForm`, `GoalDetail` | organism | Inhalt; Hüllen Dialog und Sheet | `FamilyGoalDialog` |
| `useRewardsView` | hook | gewähltes Glas (URL), nächster Wunsch, „reicht/fehlt“, vorläufiger Stand | Logik in `RewardsPage` |
| `StarJar` | molecule | Glas, Name, Stand, nächster Wunsch; als `radio` | `MemberBalanceCard` |
| `RewardShelf`, `RewardItem` | organism / molecule | Bretter und Plätze | `RewardCard` |
| `StarBook` | organism | Einträge mit Avatar, Zeit, ± Sterne | `RewardActivityList` |
| `RewardForm`, `BonusForm`, `RedeemDialog`, `RewardDetail` | organism | Inhalt; Hüllen Dialog und Sheet | gleichnamige Dialoge |
| `IconPicker`, `AccentPicker` | gemeinsam | 12 Symbole, 6 Farben | – |
| `UndoToast`, verzögertes Senden | gemeinsam | wie Spec 12, 13 und 15 | `window.confirm`, Lösch-Dialog |

Beide Seiten werden zur reinen Zusammensetzung (< 200 Zeilen).

### Weg (`GoalTrail`)

- **Trittsteine** liegen genau auf der Weg-Linie (`getPointAtLength`, Anteil = Schritt ÷ Ziel). Bis 20 Schritte einer je Schritt, bis 50 jeder fünfte, darüber jeder zehnte. Auf Mobile höchstens 10 Steine, also ab 11 Schritten jeder zweite usw.
- **Gegangen:** Weg in der Zielfarbe, Stein gefüllt mit Haken. **Offen:** heller Weg, Stein mit Zahl.
- **Figur:** Avatar der Person mit dem letzten Beitrag an der aktuellen Stelle. Ohne Beitrag keine Figur und „Der erste Schritt wartet auf euch.“ statt der Beschreibung.
- **Ziel:** Kreis 84 · 72 · 52 mit dem Symbol.

### Glas und Regal

- **Füllung des Glases** = Stand ÷ Preis des nächsten Wunsches. Das ist der billigste, der mehr kostet als der Stand (wie Spec 12). Reicht der Stand für alles: volles Glas und „Reicht für alles“. Die Sterne im Glas sind Schmuck, es zählt die Zahl.
- **Platz im Regal:**

| Status | Bedingung | Aussehen |
|---|---|---|
| reicht | Stand ≥ Preis | volle Farbe, Lichtschein, „Einlösen“ 44 |
| nächster | erster Wunsch darüber | volle Farbe, Pille „noch 8 ★“ |
| später | alle weiteren | blass, „noch 18 ★“ |
| fremdes Glas (Kind) | reicht, aber nicht das eigene | Lichtschein, Text „Reicht schon“ statt Knopf |

### Formulare (Dialog 640 / Sheet)

- **Ziel:** Titel (/100) · Symbol · Farbe · Schritte (Zähler mit − und +, Zahl auch tippbar, 2–100, vorbelegt 10) · Termin „Ohne“ / „Datum …“ · Warum (/500). Bearbeiten zeigt „Löschen“ links, kleinste Schrittzahl = aktueller Stand.
- **Belohnung:** Name (/80) · Symbol · Farbe · Sterne 10 · 20 · 30 · 50 · 100 · „Andere …“ (Feld 1–10000, vorbelegt 20) · Vorschau „Paul braucht dafür noch 8 Sterne …“ bzw. „Paul hat schon genug.“ · Beschreibung (/500).
- **Bonus:** Für wen (Kinder zuerst) · 1 · 2 · 3 · 5 · 10 · „Andere …“ (1–500) · Wofür (/160). Knopf „3 Sterne schenken“.
- Auf Mobile erreicht man Warum und Beschreibung durch Scrollen. Server-Fehler stehen oben, Eingaben bleiben.

### Einlösen und Detail (Dialog 480 / Sheet)

- **Einlösen:** großes Symbol, Rechnung „42 − 40 = 2“ mit „hast du / kostet / bleiben“. Erwachsene wählen die Person; wer nicht genug hat, ist gesperrt. Auch Erwachsene mit genug Sternen stehen zur Wahl.
- **Ziel-Detail:** Symbol, Termin, Wellenlinie, die letzten 3 Beiträge, „Schritt geschafft“; Erwachsene: Stift, Löschen.
- **Belohnungs-Detail:** Beschreibung, Balken je Kind mit „noch n ★“ oder „reicht“, unten „Einlösen“ oder „Weiter sparen“; Erwachsene: Entfernen.

## 7. Zustände, Rechte und Interaktionen

| Zustand | So sieht es aus |
|---|---|
| Laden | Kopf sofort (ohne Zahlen), Skelett in Form von Weg und Karten bzw. Gläsern und Regal. Kein zentraler Spinner |
| Fehler beim Laden | 🔌 „Das hat nicht geklappt.“ + heutiger erster Satz der Seite + [Nochmal versuchen] |
| Keine Ziele | ⛰️ „Euer nächstes Abenteuer wartet.“ Erwachsene: + [Erstes Ziel anlegen]; Kind: „Neue Ziele legen die Eltern an. Hast du eine Idee? Sag sie ihnen!“ Rechte Spalte bleibt, leere Karten entfallen |
| Regal leer | 🎁 „Das Regal ist noch leer.“ Gläser zeigen „Noch kein Wunsch im Regal“ |
| Sternenbuch leer | „Noch ist das Sternenbuch leer. Verknüpft Sterne mit einer Aufgabe und legt los.“ |
| 6 Ziele aktiv | Karte „Neues Ziel“ entfällt, Knopf oben gesperrt mit dem Server-Text als Hinweis |
| Schritt | Figur zieht sofort weiter, Toast 5 s „Schritt 8 geschafft · Winterspaziergänge · noch 2“ + Rückgängig. POST erst danach |
| Mehrmals tippen | Zählt im selben Toast hoch („2 Schritte geschafft“), ein POST mit `amount` (höchstens 10, höchstens der Rest) |
| Ziel geschafft | Letzter Schritt: Toast wie sonst. Nach der Server-Antwort Konfetti, „Gemeinsam geschafft“ und [Weiter]. „Weiter“ legt die Medaille unter „Schon geschafft“ ab, das nächste Ziel rückt auf |
| Einlösen | Stand sinkt sofort, Toast 5 s „Eingelöst, viel Spaß! · Paul hat noch 2 Sterne“ + Rückgängig. POST erst danach |
| Löschen, Entfernen | Sofort ausgeblendet, Toast 5 s + Rückgängig, DELETE erst danach |
| Termin vorbei | Eyebrow bzw. Karte „Wunschtermin war am 5. Dez“, ohne Warnfarbe |
| Fehler einer Aktion | Toast im Fehlerstil mit Server-Text, Zustand springt zurück |

Beim Verlassen der Seite, im Hintergrund oder bei einer anderen Aktion wird Wartendes sofort gesendet.

| Aktion | Admin | Elternteil | Kind |
|---|---|---|---|
| Alles ansehen, Glas wählen | ja | ja | ja, ohne Eltern-Stände |
| Schritt eintragen | ja | ja | ja |
| Ziel, Belohnung anlegen; Ziel ändern; löschen; Bonus | ja | ja | nein, Knöpfe fehlen |
| Einlösen | für alle | für alle | nur für sich |

- **Antippen:** Karte und Wunsch öffnen das Detail, „+1“ und „Einlösen“ handeln direkt. Einlösen fragt immer mit der Rechnung nach.
- **Tastatur:** `N` = Neues Ziel bzw. Belohnung, Pfeiltasten wechseln das Glas, Enter öffnet, Esc schließt.

## 8. Responsive Breakpoints

| Breite | Ziele | Schätze | Formular |
|---|---|---|---|
| ≥ 1600 | Weg + 380, Karten 4 Spalten | Regal 4 je Brett + Sternenbuch 380 | Dialog 640 |
| 1200–1599 | Weg + 320, Karten 2 Spalten, Seite scrollt | Regal 4 je Brett + 320 | Dialog 640 |
| 600–1199 | 1 Spalte (Referenz `61`) | 1 Spalte, 4 je Brett | Dialog 640 |
| < 600 | Mobile (Referenz `60`) | 2 je Brett | Bottom-Sheet |

## 9. Design-Tokens

Es kommen **keine neuen Tokens** dazu.

| Zweck | Token |
|---|---|
| Person | `resolveMemberColor()` (Avatar, Deckel, Säule, Balken) |
| Ziel- und Wunschfarbe | `member.palette[]` über einen kleinen Helfer (E7): `.base` Weg und Linie, `.soft` Symbolfläche, `.night` abends |
| Landschaft | Farbskala `sage`, per `color-mix` abgestuft; Haus `accent.clay` |
| Sterne | `member.palette.butter`, Text `chip.starText`, Fläche `chip.starBg` |
| Regalbrett | `color-mix` aus `accent.clay` und `member.palette.butter.base` |
| Preisschild | `background.surfaceSolid`, Text `chip.starText` |
| Minus im Sternenbuch | `accent.clay`, Plus `status.success` |
| Auswahl, Fokus | `action.primary`, `focus.ring` 2 px, Abstand 3 |
| Maße | `radius.card` 26, `radius.control` 12, `size.touchTarget` 44 |

## 10. Accessibility

- **Weg:** ein Bild mit Textalternative „7 von 10 Schritten geschafft, zuletzt Ida“. Steine, Figur und Konfetti `aria-hidden`. Karten: `progressbar` mit demselben Text.
- **Gläser:** `radiogroup` „Für wen?“, Name „Paul, 42 Sterne, noch 8 bis Kinoabend“.
- **Regal:** Liste. Eintrag „Kinoabend, 50 Sterne, noch 8“. Knopf „Abendessen aussuchen für 40 Sterne einlösen“. Blass ist nie das einzige Zeichen, der Text steht immer dabei.
- **[+1]:** Label „Einen Schritt bei Weihnachtsfilme schauen eintragen“.
- **Symbole und Farben:** `radiogroup` mit Namen („Fahrrad“, „Pflaume“).
- **Toast:** `role="status"`, per Tastatur erreichbar, die Zeit hält bei Fokus und Hover an.
- **Größen:** UI-Text min. 12 px (Desktop) bzw. 12,5 px (Mobile). Ausnahme: Zahlen auf Mobile-Trittsteinen 11,5/800. Touch 44 × 44.
- **Bewegung:** Figur 600 ms, Konfetti einmal 1,5 s. Bei `prefers-reduced-motion` beides ohne Bewegung.

## 11. Abnahme-Checkliste

- [ ] **Referenzen:** Desktop neben `58` und `59`, Tablet neben `61`, Mobile neben `60`, Zustände neben `62`.
- [ ] **Demo-Daten wie im Mockup:** 4 aktive Ziele (7/10, 3/8, 5/6, 22/40), 3 geschaffte, 14 Schritte in der Woche; Paul 42 · Lina 28 · Ida 13 · Miriam 9 · Jonas 6; 8 Belohnungen.
- [ ] Trittsteine liegen in jeder Breite auf dem Weg, auch nach Größenänderung; geprüft mit Zielen über 2, 10, 40 und 100 Schritte.
- [ ] Schritt, mehrmals tippen, letzter Schritt und Rückgängig geprüft; Senden erst nach 5 s, beim Verlassen sofort.
- [ ] Glas wählen ändert das Regal und steht in der URL.
- [ ] Reicht / nächster / später / fremdes Glas stimmen.
- [ ] Einlösen mit Rechnung, Rückgängig, zu wenig Sterne.
- [ ] **Rechte:** Kind ohne Anlegen, Bearbeiten, Löschen, Bonus; löst nur für sich ein.
- [ ] Laden, Fehler, leer (Erwachsene und Kind), 6 Ziele, Termin vorbei, 1 / 2 / 4 Kinder geprüft.
- [ ] Tastatur und Screenreader laut Abschnitt 10, sichtbarer Fokus überall.
- [ ] Abend und Nacht laut Abschnitt 5; `contrast-check` grün.
- [ ] Farben nur über Tokens; `no-raw-colors.mjs` grün; alle Dateien < 200 Zeilen.
- [ ] Keine neuen Dependencies, keine API-, Typ- oder PHP-Änderung.
- [ ] `npm run build` grün.

## 12. Entscheidungen

| # | Frage | Entscheidung | Stand |
|---|---|---|---|
| E1 | **Bilder der Seiten.** | Ziele = Weg durch die Landschaft, Schätze = Sternengläser und Wunschregal. | freigegeben |
| E2 | **Rückgängig.** Die API kann Schritte und Einlösungen nicht zurücknehmen. | „Schritt geschafft“ und „Einlösen“ werden 5 s verzögert gesendet. | freigegeben |
| E3 | **API und Datenbank.** | Bleiben unverändert. Belohnungen sind weiter nicht bearbeitbar. | freigegeben |
| E4 | **Welches Ziel ist groß?** | Das erste aktive, also das mit dem frühesten Termin. Keine eigene Auswahl. | Vorschlag |
| E5 | **Löschen.** | Ziel und Belohnung ebenfalls mit 5 s Rückgängig statt Rückfrage. | Vorschlag |
| E6 | **Mehrere Schritte.** | Mehrmals tippen wird zu einem Beitrag zusammengefasst. Eine Notiz gibt es in der Oberfläche weiter nicht. | Vorschlag |
| E7 | **Farben.** | 6 Farben der Mitglieder-Palette: Ton, Salbei, Taube, Pflaume, Butter, Rose. Gespeichert wird ihr `base`-Wert. Alte Farben werden nur für die Anzeige zugeordnet; es fehlen noch `#7B5EA7` → Pflaume, `#C58B2B` → Butter, `#4F8A62` → Salbei. | Vorschlag |
| E8 | **Zeichnungen.** | Eigene SVGs im Code, keine Bilddateien, Farben aus Tokens. | Vorschlag |
| E9 | **Eltern-Stände.** | Klein im Kopf bzw. unten, Kinder sehen sie nicht. | Vorschlag |
| E10 | **Mobile.** | Bearbeiten und Löschen im Detail-Sheet, Neu nur über das globale Plus. | Vorschlag |
