# 18 · Familie & Einstellungen

Vom Product Owner am 15.12.2026 freigegeben (Bilder 70–74 und E1–E5 in Abschnitt 12). E6–E13 sind Detail-Vorschläge von Claude und gelten, solange der Product Owner nicht widerspricht.

**Verbindliche Bilder:**
- `reference/70-familie-desktop-1920x1080.webp`: Familie, oben hell als Jonas (Admin), unten Abend als Paul (Kind)
- `reference/71-einstellungen-desktop-1920x1080.webp`: Einstellungen, oben hell als Jonas, unten Abend als Paul
- `reference/72-familie-mobile-390x844.webp`: Familie hell/Abend, Person geöffnet, Einstellungen hell/Abend/gescrollt (je 390 × 844 bei 2×)
- `reference/73-familie-tablet-800x1280.webp`: Familie und Einstellungen, je hell/Abend
- `reference/74-familie-zustaende.webp`: Formulare, Handy verbinden, Entfernen, pausiert, leer, Laden, Fehler, Rückgängig
- `reference/75-familie-masse.webp`: **Maßreferenz**

**Mockup-Quellen:** `mockups-source/familie.html`, `familie-tablet.html`, `familie-mobile.html`, `familie-masse.html`. Gemeinsam: `familie.css`, `familie.js`.
Parameter: `?seite=familie|einstellungen`, `&theme=dark`, `&as=paul`, `&wer=Lina`. Zustände `&state=`: Familie `neu|fehler|edit|handy|code|weg|pause|empty`, Einstellungen `ruhe|block|toast`, nur Mobile zusätzlich `person|load|error`. Tablet nur Grundzustand.

Werte daraus ablesen, den Code nicht kopieren. Der QR-Code im Mockup ist nur ein Muster.
**Routen:** `/family` (besteht) und **neu `/settings`** im Frontend · `src/features/family/`, `companion/`, `preferences/`. Hilfe, Administration und „Familienboard einrichten“ gehören nicht zu dieser Karte.

## 0. Was bleibt (nicht anfassen)

- **API, PHP, Datenbank:** unverändert. Genutzt werden `/family-members` (GET, POST, PUT, **DELETE**), `/auth/invitations` (POST), `/admin/devices` (GET, DELETE), `/profile-preferences` (GET, PUT) und die Push-Endpunkte.
- **DELETE `/family-members/{id}`** und `isActive` gibt es auf dem Server schon. Im Frontend fehlen nur die API-Funktion zum Löschen und die Bedienung.
- **Person:** Name 2–80, Geburtsdatum optional und nicht in der Zukunft, Rolle `ADMIN`, `PARENT`, `CHILD`, Kind mit PIN 4–8 Ziffern (optional), Erwachsene mit Passwort 8–128.
- **Geheimnisse beim Ändern:** Ein leeres Feld wird **weggelassen**, nie als leerer Text gesendet. Eine leere PIN würde die vorhandene löschen. Wechselt ein Kind zu Erwachsen, ist ein Passwort Pflicht.
- **Handy-Link:** gilt einmal und zehn Minuten (`expiresAt` vom Server).
- **Einstellungen:** dieselben Felder und Karten-IDs wie in `constants/profilePreferences.ts`. Personen- und Kalenderfilter speichert weiterhin der Kalender; `PUT` darf sie nicht überschreiben (`calendarMemberIds`, `calendarIds` unverändert lassen oder weglassen).
- **Helligkeit:** weiter über `useAppearance`, nur auf diesem Gerät. Die Wahl des Design-Presets bleibt in der Administration.

## 1. Ziel und Nutzungsszenario

**Familie** ist das Bild an der Wand: Wer gehört zu uns, wer hat bald Geburtstag? **Einstellungen** sollen zeigen, was sie bewirken, statt es zu beschreiben.

- **Alle:** sich selbst im Bild finden, den nächsten Geburtstag sehen, die eigene Ansicht einrichten.
- **Eltern:** Person anlegen, Farbe und PIN ändern, ein Handy verbinden.
- **Admin:** ein verlorenes Gerät abmelden.

## 2. Informationsarchitektur

```
/family
├─ Kopf: „Familie · 5 Personen · Paul hat in 12 Tagen Geburtstag“ · „Das sind wir.“
│        [Handy verbinden] [Neue Person] (Erwachsene)
├─ Familienbild: Wimpelkette (Geburtstage) · Figuren · Namensknöpfe
├─ Person: Geburtstag, Farbe, Geräte (Admin) · [Bearbeiten] [Handy verbinden]
├─ Nächste Geburtstage
└─ Verbundene Geräte (nur Admin)

/settings   (Profilmenü → „Meine Einstellungen“)
├─ Profil: „Gilt nur für dich, auf allen deinen Geräten.“ · [Profil] (Erwachsene)
├─ Meine Übersicht · Mein Wandmodus
├─ Ruhezeit · Kalender öffnet mit
└─ Aussehen · Nachrichten          ← Marke „nur dieses Gerät“
```

- Der Geburtstag steht nur in der Kopfzeile, wenn er höchstens 31 Tage entfernt ist. Am Tag selbst: „Paul hat heute Geburtstag“, morgen: „morgen“.
- **Profilmenü:** „Ansicht & Ruhezeiten“ heißt jetzt „Meine Einstellungen“ und führt auf `/settings`. Der Dialog `PersonalizationDialog` entfällt. Auf Mobile steht der Eintrag auch unter „Mehr“.
- „Profil“ in den Einstellungen öffnet das eigene Formular. Kinder sehen den Knopf nicht.

## 3. Desktop-Aufbau (≥ 1200)

Referenz `70`, `71`, Maße `75`. Sidebar 288 · Abstand 28 · Inhalt 1548.

### Familie
- **Kopf** 92, Titel 46. Links 1126, rechts 400, Abstand 22.
- **Bild** 1126 × 635 mit Rand 14. Darunter „Verbundene Geräte“ 253 hoch in zwei Spalten.
- **Ohne Geräte** (Elternteil, Kind) füllt das Bild die ganze Höhe, der Himmel wird größer.
- **Rechts** oben die gewählte Person, darunter „Nächste Geburtstage“ mit allen Personen.
- **Vorausgewählt** ist, wer in höchstens 31 Tagen Geburtstag hat, sonst man selbst.

### Einstellungen
- Links 926: Profil, Übersicht, Wandmodus. Rechts 600: Ruhezeit, Kalender, Aussehen, Nachrichten.
- Im Profil-Feld der Sidebar zeigt ein Rahmen, dass man hier ist.

## 4. Tablet- und Mobile-Aufbau

**Tablet 600–1199 (Referenz `73`):** Rand 28, Titel 40. Bild 744 × 429, darunter die Person als breite Karte, dann Geburtstage und Geräte nebeneinander. Höchstens 4 Geräte, danach „Alle 5“. Einstellungen einspaltig: Profil, Ruhezeit, Kalender, Aussehen, Nachrichten, Übersicht, Wandmodus. Knöpfe 52.

**Mobile < 600 (Referenz `72`):**
- **Familie:** Titel 34, Knöpfe 46 im Kopf. Bild 370 × 316, Monatsnamen entfallen. Antippen einer Figur öffnet das Blatt mit der Person. Darunter 3 Geburtstage und 3 Geräte, „Alle 5“ öffnet das Blatt mit allen.
- **Einstellungen:** Titel „So mag ich’s am liebsten.“, dieselbe Reihenfolge wie Tablet. Kacheln in 2 Spalten, 54 hoch.
- **Kein Hover.** Der Rahmen um eine Person erscheint nur, solange ihr Blatt offen ist.

## 5. Abend- und Nachtmodus

- **Abend (`semantic.dark`):** Nachthimmel mit Mond statt Sonne, Fenster leuchten warm. Figuren behalten ihre Farbe, Schals und Rand creme.
- **Nacht (`semantic.night`):** **kein Blur**, kein Schatten, das Bild fast schwarz, Figuren gedimmt. Das Bild darf ein dunkles Zimmer nicht aufhellen.
- Kontraste ≥ 4,5 : 1 für Text, auch auf Namensknöpfen und Monatsnamen.

## 6. Komponentenliste (je < 200 Zeilen, lesbar formatiert)

| Komponente | Ebene | Aufgabe | Ersetzt |
|---|---|---|---|
| `useFamilyView` | hook | Reihenfolge, Alter, Tage bis zum Geburtstag, Auswahl | Logik in `FamilyPage` |
| `FamilyPortrait` | organism | Landschaft, Haus, Anordnung, Namensknöpfe | Karten-Raster |
| `FamilyFigure` | molecule | eine Figur aus Farbe, Buchstabe, Rolle, Alter | – |
| `BirthdayGarland` | molecule | Wimpelkette | – |
| `MemberPanel` | organism | Person; Hüllen Karte und Sheet | `FamilyMemberCard` |
| `BirthdayList` | organism | nächste Geburtstage | – |
| `DeviceList`, `DeviceRow` | organism / molecule | Geräte, Abmelden | `DeviceManagerCard` |
| `MemberForm`, `ColorPicker` | organism / molecule | Formular mit Figur als Vorschau | `MemberDialog` |
| `ConnectPhonePanel` | organism | Person wählen, QR-Code | `ConnectMobileDialog` |
| `RemoveMemberDialog` | organism | Entfernen oder pausieren | – |
| `SettingsPage`, `useAutoSavePreferences` | page / hook | Aufbau, sofort speichern | `PersonalizationDialog` |
| `CardArranger` | organism | Vorschau sortieren, ein- und ausblenden | `PreferenceToggleGrid` |
| `QuietHoursDial` | molecule | 24-Stunden-Uhr | – |
| `CalendarViewPicker`, `BrightnessPicker`, `DeviceMessages` | molecule | Auswahl mit Bildern, Push | Teile der alten Dialoge |
| `UndoToast`, verzögertes Senden | gemeinsam | wie Spec 12–17 | `window.confirm` |

`DeviceManagerCard` und `AppearanceSettingsCard` in der Administration bleiben, bis deren eigene Karte dran ist. Dieselben Hooks nutzen, keine zweite Datenhaltung.

### Familienbild (`FamilyPortrait`)

- **Reines SVG im Code**, keine Bilddateien. Nur Farbe, Anfangsbuchstabe, Rolle und Alter, kein neues Datenfeld. Ist `avatarUrl` gesetzt, füllt das Bild den Kopf.
- **Reihenfolge:** Kinder in der Mitte, Erwachsene abwechselnd außen (links, rechts). Innerhalb stabil nach Geburtsdatum, sonst nach Name. Die Plätze springen nie beim Laden.
- **Größe (Anteil der vollen Höhe):** Erwachsene 1 und 0,95 im Wechsel. Kinder `0,39 + 0,037 × Alter`, begrenzt auf 0,46–0,92. Kind ohne Geburtsdatum 0,7.
- **Hände:** Nachbarn halten sich an der Hand, die äußeren winken. Eine Person allein winkt mit beiden.
- **Muster je Farbe:** Ton Streifen quer, Pflaume Punkte, Taube Streifen längs, Salbei Zickzack, Butter Sterne, Rose Karo, See Wellen, Stein Schrägstreifen. So trägt nicht nur die Farbe die Unterscheidung.
- **Ab 7 Personen** stehen Kinder in einer zweiten Reihe davor. Auf Mobile liegen die Namen ab 6 Personen als umbrechende Reihe **unter** dem Bild.
- **Gleiche Farbe** zweier Personen ist erlaubt, der Buchstabe trennt.
- **Wimpelkette:** 12 Wimpel, Januar bis Dezember. Ein Geburtstag färbt den Wimpel. Mehrere im selben Monat: die Buchstaben stehen nebeneinander, Farbe der ersten Person, ab drei „+“. Der heutige Monat ist hinterlegt. 29. Februar zählt in anderen Jahren am 28.

### Formular „Person“ (Dialog 600 / Sheet)

- Links die Figur als Vorschau: Name, Farbe und Rolle wirken sofort. Auf Mobile ebenso (92 × 140).
- **Reihenfolge:** Name · Rolle · Farbe · Geburtstag · PIN oder Passwort · beim Bearbeiten „Profil aktiv“.
- **Farbe:** alle 8 Atelier-Farben. Vergebene zeigen den Buchstaben, bleiben aber wählbar. Vorbelegt ist die erste freie.
- **Rolle Erwachsen:** Das PIN-Feld wird zu „Passwort“, beim Anlegen Pflicht (mindestens 8 Zeichen).
- **Auge** zeigt PIN oder Passwort an. `autocomplete="new-password"`, PIN mit `inputmode="numeric"`.
- Fehler stehen am Feld, der Server-Text darunter. Ungespeicherte Eingaben: beim Schließen einmal nachfragen.

### Handy verbinden (Dialog 600, QR 500 / Sheet)

- Vom Kopf aus zuerst die Person wählen, aus der Personenkarte direkt zum Code. Nur **aktive** Profile.
- QR-Code mit `qrcode.react` (schon vorhanden) 228 in weißer Fläche 252, auch abends weiß. Darunter läuft die Zeit sichtbar ab.
- „Teilen“ nur, wenn `navigator.share` da ist. **Abgelaufen:** Code unscharf, darüber „Neuen Code anzeigen“.
- Die Adresse nie protokollieren und nicht in Screenshots oder Tickets zeigen.

### Vorschau sortieren (`CardArranger`)

- Die Kacheln stehen in der echten Reihenfolge von links oben nach rechts unten. Antippen blendet aus, die Karte wandert zu „Aus“. Antippen dort hängt sie hinten an.
- **Ziehen** an der ganzen Kachel mit der Maus, auf Touch **nur am Griff**, damit man scrollen kann. Mit Pointer Events, keine neue Bibliothek.
- **Ohne Ziehen:** Der Griff ist ein Button. Er öffnet „Nach vorne“, „Nach hinten“, „Ausblenden“; mit Tastatur verschieben ihn die Pfeiltasten. Darum liegt der Griff neben, nicht in der Kachel-Schaltfläche, Trefferfläche 44.
- Eine Karte muss bleiben: Die letzte lässt sich nicht ausblenden, Hinweis „Eine Karte bleibt immer sichtbar.“
- „Systemstatus“ sehen nur Admins. Für andere fehlt die Kachel, der gespeicherte Wert bleibt erhalten.

### Ruhezeit (`QuietHoursDial`)

- 24-Stunden-Uhr, **Mitternacht oben**. Der blaue Bogen ist die Ruhezeit, in der Mitte die Dauer („9 Stunden“, „8 ½ Stunden“).
- Griffe Mond und Sonne lassen sich in 15-Minuten-Schritten ziehen. Die Felder „Von“ und „Bis“ sind gleichwertig und genauer.
- **Aus:** Uhr blass, Felder gesperrt, Werte bleiben stehen.
- Beginn gleich Ende: Fehler am Feld, es wird **nicht** gesendet.

### Sofort speichern

- Kein Speichern-Knopf. Jede Änderung gilt sofort in der Oberfläche und wird gesendet; Ziehen und Uhrzeiten gebündelt 600 ms nach der letzten Änderung, auch beim Verlassen der Seite.
- **Nur geänderte Felder** senden, der Server ergänzt den Rest. Anfragen nacheinander, damit die letzte gewinnt.
- Ausblenden zeigt 5 s „Schule ist ausgeblendet“ + Rückgängig. Andere Änderungen brauchen keinen Toast. Für Screenreader still „Gespeichert“.
- Fehler: „Die Einstellungen konnten nicht gespeichert werden.“, die Ansicht springt zurück.

## 7. Zustände, Rechte und Interaktionen

| Zustand | So sieht es aus |
|---|---|
| Laden | Kopf sofort (ohne Zahlen), Skelett in Form der Karten. Kein zentraler Spinner |
| Fehler beim Laden | „Das hat nicht geklappt.“ + „Die Familie konnte nicht geladen werden.“ bzw. „Deine Einstellungen konnten nicht geladen werden.“ + [Nochmal versuchen] |
| Geräte laden nicht | nur in dieser Karte, die Seite bleibt benutzbar |
| Keine Personen | gestrichelte Umrisse, „Wer gehört zu euch?“ + [Erste Person hinzufügen] (Erwachsene) |
| Niemand mit Geburtsdatum | Kette ohne Farben, Liste „Noch keine Geburtstage eingetragen.“ |
| Einzelne ohne Geburtsdatum | fehlen in der Liste, Namensknopf ohne Alter |
| Heute Geburtstag | statt der Zahl „Heute“, Figur mit Krone (einfacher Doodle in `accent.butter`) |
| Pausiert | Figur grau und halb durchsichtig, Knopf „pausiert“, Chip „Pausiert“, kein „Handy verbinden“ |
| Pausieren | Toast 5 s „Lina ist pausiert“ + Rückgängig, gesendet erst danach |
| Wieder aktivieren | Schalter im Formular, sofort |
| Entfernen | Dialog 500, **kein** Rückgängig. [Pausieren] ist der Hauptknopf, [Abbrechen] hat den Fokus. Ist die Person schon pausiert, heißt der Hauptknopf „Behalten“ und der Hinweis entfällt |
| Gerät abmelden | Zeile wandelt sich: „Wirklich abmelden?“ [Behalten] [Abmelden]. Sofort gesendet, **nicht** verzögert |
| Dieses Gerät | Text „Dieses Gerät“ statt Knopf |
| Push vom Browser blockiert | Schalter gesperrt mit Erklärung, kein Testknopf |
| Push nicht möglich | Text „Dieser Browser kann keine Nachrichten empfangen.“ |
| Fehler einer Aktion | Toast im Fehlerstil mit Server-Text, Zustand springt zurück |

Beim Verlassen der Seite, im Hintergrund oder bei einer anderen Aktion wird ein wartendes Pausieren sofort gesendet.

| Aktion | Admin | Elternteil | Kind |
|---|---|---|---|
| Familie, Geburtstage ansehen | ja | ja | ja |
| Person anlegen, ändern, pausieren, entfernen | ja | ja | nein, Knöpfe fehlen |
| Handy verbinden | ja | ja | nein, Knöpfe fehlen |
| Verbundene Geräte | ja | nein, Karte fehlt | nein, Karte fehlt |
| Eigene Einstellungen | ja | ja | ja |

- Die Geräteliste wird nur für Admins angefragt, sonst gar nicht erst geladen. Auch die Zeile „Geräte“ in der Person fehlt dann.
- **Sich selbst** kann niemand pausieren oder entfernen. Schalter und Knopf fehlen.
- **Letzter aktiver Admin:** lässt sich nicht pausieren, entfernen oder herabstufen. Hinweis „Mindestens ein Admin muss bleiben.“
- Die Auswahl steht in der URL (`?person=<id>`), damit „Zurück“ sie behält. Unbekannte IDs fallen still auf die Vorauswahl zurück.
- **Tastatur:** `N` = Neue Person, Esc schließt, Pfeile wechseln zwischen den Namen.

## 8. Responsive Breakpoints

| Breite | Familie | Einstellungen | Formular |
|---|---|---|---|
| ≥ 1600 | Bild + 400 | 1fr + 600 | Dialog 600 |
| 1200–1599 | Bild + 340, Geräte einspaltig | 1fr + 460, Kacheln 3 Spalten | Dialog 600 |
| 600–1199 | untereinander (Referenz `73`) | einspaltig | Dialog 600 |
| < 600 | Referenz `72` | einspaltig | Bottom-Sheet |

Auf niedrigen Bildschirmen schrumpft zuerst der Himmel, nie die Figuren oder Namen. Danach scrollt die Seite.

## 9. Design-Tokens

Es kommen **keine neuen Tokens** dazu.

| Zweck | Token |
|---|---|
| Figur, Wimpel, Avatar | `memberPalette` über den vorhandenen Helfer (`avatar`, `base`, `soft`, `text`, `night`) |
| Landschaft | Abstufungen aus `sage`, Himmel aus `dove`, Dach aus `clay`, Sonne aus `butter`, per `color-mix` in einem Helfer in `src/theme/` |
| Ruhezeit-Bogen, Tagesring | `dove`, `butter` |
| Auswahl | `action.primary`, `focus.ring` |
| Entfernen, Fehler | `status.error` |
| Maße | Bild Radius 18, Kachel 16, `size.touchTarget` 44 |

## 10. Accessibility

- **Familienbild:** SVG dekorativ (`aria-hidden`). Bedient wird über die Namensknöpfe: echte Buttons mit `aria-pressed`, Name „Paul, 8 Jahre, Kind“. Ein Klick auf die Figur wirkt gleich, ist aber kein eigener Tab-Stopp.
- **Wimpelkette:** `role="img"` mit Text aller Geburtstage.
- **Farbwahl:** `radiogroup`, jede Farbe mit Namen und „schon vergeben“. Auswahl zusätzlich als Haken.
- **Uhr:** Griffe sind `role="slider"` mit `aria-valuetext` „22 Uhr“. Pfeile 15 min, Bild auf/ab 1 h.
- **Kacheln:** `aria-pressed`, neue Position per `aria-live` („Einkauf, Platz 3 von 8“).
- **QR-Code:** Textalternative plus „Link kopieren“. Restzeit nur jede Minute ansagen.
- **Größen:** UI-Text min. 12 px (Desktop) bzw. 12,5 px (Mobile). Touch 44 × 44, Farbfelder mobil 43 × 44 ohne Lücke.
- **Bewegung:** Figuren winken beim ersten Öffnen einmal (600 ms). Bei `prefers-reduced-motion` und `lite` nicht.

## 11. Abnahme-Checkliste

- [ ] **Referenzen:** Desktop neben `70` und `71`, Mobile neben `72`, Tablet neben `73`, Zustände neben `74`.
- [ ] Familienbild mit 1, 2, 5, 8 und 12 Personen, zwei gleichen Farben, langem Namen (80 Zeichen), ohne Geburtsdatum.
- [ ] Geburtstage: heute, morgen, Jahreswechsel, 29. Februar, zwei im selben Monat. Lokales Datum, nicht UTC.
- [ ] Anlegen und Ändern: Kind, Erwachsener, Wechsel der Rolle. **PIN bleibt, wenn das Feld leer ist.**
- [ ] Pausieren mit Rückgängig, beim Verlassen sofort gesendet. Pausierte Person kann sich nicht anmelden, nach dem Aktivieren wieder.
- [ ] Entfernen nur nach Rückfrage; eigenes Profil und letzter Admin geschützt.
- [ ] Handy verbinden: scannen, kopieren, teilen, ablaufen lassen, neuen Code holen. Kein Link in Logs oder Bildern.
- [ ] Gerät abmelden gilt sofort, eigenes Gerät geschützt.
- [ ] Einstellungen: jede Änderung übersteht das Neuladen und erscheint auf einem zweiten Gerät; „nur dieses Gerät“ erscheint dort nicht.
- [ ] Übersicht und Wandmodus zeigen genau die gewählte Reihenfolge. Sortieren mit Maus, Finger **und** Tastatur.
- [ ] Kalenderfilter sind nach dem Speichern der Einstellungen unverändert.
- [ ] Ruhezeit über Mitternacht und am Tag, gleicher Beginn und Ende, aus.
- [ ] **Rechte:** Elternteil ohne Geräte, Kind ohne Verwaltungs-Knöpfe, keine Anfrage an `/admin/devices`.
- [ ] Dialoge und Blätter sind deckend, Toast ist in Hell, Abend und Nacht lesbar.
- [ ] Laden, Fehler, leer geprüft. Tastatur und Screenreader laut Abschnitt 10.
- [ ] Abend und Nacht laut Abschnitt 5; `contrast-check` und `no-raw-colors.mjs` grün; alle Dateien < 200 Zeilen.
- [ ] Keine neuen Dependencies, keine Änderung an API, PHP oder Datenbank. `npm run build` grün.

## 12. Entscheidungen

| # | Frage | Entscheidung | Stand |
|---|---|---|---|
| E1 | **Bild der Seite.** | Die Familie steht gezeichnet vor dem Haus, die Wimpelkette zeigt die Geburtstage. | freigegeben |
| E2 | **Einstellungen.** | Eigene Seite statt Dialog, mit Vorschau. | freigegeben |
| E3 | **Pausieren und entfernen.** | Neu in der Oberfläche, der Server kann es schon. | freigegeben |
| E4 | **Verbundene Geräte.** | Stehen bei der Familie, nur für Admins. | freigegeben |
| E5 | **Design-Preset.** | Die Wahl „Atelier“ oder „Klassisch“ bleibt in der Administration. | freigegeben |
| E6 | **Speichern.** | Einstellungen gelten sofort, ohne Knopf. | Vorschlag |
| E7 | **Adresse der Seite.** | `/settings`, im Profilmenü „Meine Einstellungen“. | Vorschlag |
| E8 | **Pausieren.** | 5 s Rückgängig, gesendet wird erst danach. | Vorschlag |
| E9 | **Gerät abmelden.** | Kurze Rückfrage in der Zeile, gilt dann sofort. | Vorschlag |
| E10 | **Schutz.** | Eigenes Profil und letzter Admin können nicht pausiert oder entfernt werden. | Vorschlag |
| E11 | **Größe der Figuren.** | Kinder wachsen mit dem Alter. | Vorschlag |
| E12 | **Helligkeit.** | Zusätzlich auf der Einstellungsseite, für alle erreichbar, nicht nur für Admins. | Vorschlag |
| E13 | **Muster.** | Jede Farbe hat ein eigenes Muster. | Vorschlag |
