# Änderungsprotokoll · Design-SPOT „Atelier“

## 2027-01-02 · Umgesetzt: Wochenplaner „Unsere Woche“

- Vom Product Owner am 02.01.2027 freigegeben, Schritte 1 bis 3 gebaut. Die Kinderansicht bleibt offen, bis er sie ansagt.
- Neue Spec 33 mit `reference/130–133` und `mockups-source/wochenplaner*`. Zweite Seite der Tafel. Abweichungen vom Entwurf stehen in Spec 33 §11.
- Zwei neue Kartenfarben: `lagoon` (Sport) und `moss` (Freizeit). Aus der Tafel herausgelöst: `MagnetTray`, `MagnetFaceFields`, `WeekSwitcher`, `useCardDrag`.

## 2026-12-28 · Eigenes Symbol und Kinder-Leiste

- Spec 08 Abschnitt 10: Kinder öffnen FamilyHub über ein eigenes Symbol ohne PIN.
- Spec 22 E4 und E5: Die untere Leiste zeigt, was passt, der Rest steht unter „Mehr“. „Profil wechseln“ fragt nach.
- `MoreAreasMenu` ist das gemeinsame Menü hinter „Mehr“ für Eltern und Kinder und klappt über der Leiste auf.

## 2026-12-28 · Musik für die Kinder

- Neue Spec 29. Der Product Owner hat den Bau direkt beauftragt, ohne eigenen Entwurf.
- Neue Tokens in `src/theme/musicTokens.css`. `UploadTray` und `useUploadQueue` sind gemeinsame Bausteine für Album und Musik.
- Ergänzt Spec 22: „Meine Musik“ steht auf „Mein Tag“ ganz oben (am PC unter dem Sternenglas), „Musik“ im Kinder-Menü ab Tablet. Zwischen 1200 und 1439 px hat „Mein Tag“ zwei Spalten.

## 2026-12-28 · Spielstände gehören zum Profil

- Spiele mit Leveln oder Rekorden liegen in `GameSaveGate` (`src/features/games/progress/`). Der Stand kommt vom Server, das Gerät hält nur eine Kopie. Neue Spiele bekommen dort einen Namen und in `GameProgressService` ihre Levelzahl.
- Beim Öffnen geht es beim nächsten offenen Level weiter.
- Familie, Kind: neuer Knopf „Spielstände“. Der Dialog nutzt `ResponsiveDialog` und `NumberStepper`; Eltern tragen nach, weniger wird es dort nie.

## 2026-12-28 · Zahlenfunken nach den Regeln des Zettelspiels

- Neue Spec 28 mit Regeln, Aufbau und Bausteinen. Der Product Owner hat den Umbau ohne eigenen Entwurf freigegeben.

## 2026-12-28 · Rückfrage beim Verlassen der Spiele

- Alle Spiele liegen in `GameExitGuard`. Nach dem ersten Tipp im Spiel fragt jeder Weg hinaus (Pfeil, Leiste, Zurückwischen) „Weiterspielen?“.
- Baustein ist `ResponsiveDialog` mit Symbol. „Weiterspielen“ ist der große Knopf, „Aufhören“ steht leise darunter und reagiert erst nach 0,7 Sekunden.
- Neue Spiele kommen in `router.tsx` in dieselbe Gruppe. Knöpfe nach dem Spielende bekommen `leaveGameState` und gehen direkt.

## 2026-12-28 · Vorgabe: Ein Kopf für alle Seiten

- **Vorgabe des Product Owners:** Der Kopf ist überall einheitlich, keine Sonderwege je Seite (Spec 02 §4). `PageHeading` ist der einzige Seitenkopf, `AppHeader` ist gelöscht.
- Glocke und ⋯ stehen immer ganz rechts, auch am Desktop. Referenz 01 zeigt die Glocke noch vor den Knöpfen, es gilt Spec 02 §4.
- Unter 1600 px sitzt der Titel auf allen Seiten auf derselben Höhe, breite Werkzeuge rutschen darunter.
- Kurze Titel am Handy: „Nichts geht *unter.*“, „Unser *Zuhause*“, „Wir schaffen *das!*“, „Unsere *Schätze*“, „So mag *ich’s.*“, „Tiere *aufdecken*“, „Gleich *startklar*“.
- Ohne gemeinsamen Kopf bleiben die Vollbild-Ansichten: Album, Kinoabend, Abstimmung, Wandmodus und Wegweiser (404). Kinder behalten ihren Kopf aus Spec 22.

## 2026-12-28 · Korrektur: Profilmenü auf „Heute“ und „Aufgaben“

- Beim Umbau auf eigene Seitenköpfe fehlte am Handy und Tablet das Profilmenü, das Spec 02 verlangt. Es steht jetzt als ⋯ ganz rechts im Kopf. Die Referenzen 02, 03, 06, 29 und 30 zeigen es noch nicht, es gilt Spec 02 §4.

## 2026-12-28 · Korrektur: Profilauswahl im Passwort-Satz

- **Vorgabe des Product Owners:** Namen nicht eintippen und erraten lassen, sondern ein Profil über einen kleinen Buchstaben wählen (Spec 08 Abschnitt 9, Referenz 129). Das Mockup `login-handy.html` zeigt an dieser Stelle noch den getippten Namen.
- **Vorgabe des Product Owners:** Nach dem Abmelden steht kein Name mehr im Satz, die Auswahl kommt immer zuerst. „Zurück“ führt vom Satz zur Auswahl.

## 2026-12-28 · Umgesetzt: Login am Handy, „Die Haustür“

- Gebaut nach Spec 08 Abschnitt 9. „Angemeldet bleiben“ steht zusätzlich als Häkchen auf Tablet und Desktop.
- Die Tür schwingt 160 ms allein, erst dann lädt die Übersicht darunter. So bleibt der Anfang der Bewegung ruhig.

## 2026-12-28 · Freigegeben: Login am Handy, „Die Haustür“

- **Spec 08 Abschnitt 9**, Mockup `login-handy.html`, Referenzen 126–128. Ersetzt das Karussell am Handy. Tablet und Desktop bleiben, wie sie sind.
- **Verworfen:** Familienhaus mit Fenstern, Kacheln, Auswahl am unteren Rand und Farbkarten. Am eigenen Handy soll niemand mehr eine Person auswählen.

## 2026-12-27 · Korrektur: Untere Leiste am Handy

- **Vorgabe des Product Owners:** auf jeder Seite zwei Ziele links, Plus in der Mitte, zwei rechts (Spec 02 §4). „Tafel“ war als fünfter Punkt dazugekommen und steht am Handy jetzt unter „Mehr“.

## 2026-12-26 · Umgesetzt: Geteilte Links

- **Freigegeben** ohne Entwurf, direkt gebaut auf Branch `feature/geteilte-links` nach Spec 27. Referenzen 124–125 zeigen die fertige Seite mit gezeichneten Beispielbildern.

## 2026-12-26 · Entwurf: Rezept-Magnet und Scanner

- **Neu, noch nicht freigegeben:** Spec 25 (Rezept-Magnet) und Spec 26 (Leer? Piep!), Mockups `magnet*.html` und `scanner*.html`, Referenzen 118–123. Branch `design/rezept-scanner`. Nicht umsetzen, bis der Product Owner freigibt.
- **Quellen:** strukturierte Rezeptdaten der Rezeptseiten und Open Food Facts, beide ohne Konto und Schlüssel.
- **Datenschutz:** Gerichte, Packungen, Marken, Codes und Personen sind erfunden und selbst gezeichnet.

## 2026-12-26 · Umgesetzt: Heimkino

- **Freigegeben** am 25.12.2026, gebaut auf Branch `feature/heimkino` nach Spec 24: Desktop, Tablet, Handy, hell und „Licht aus“. Eigene Farbwerte nur in `src/theme/cinemaTokens.css`.
- **Ergänzt beim Bauen:** Am mittleren Bildschirm stehen die Flammen unter dem Titel. Bei laufenden Serien kommt die Folgenliste vor der Dringlichkeit. Verdeckte Noten zählen im Rückblick erst nach dem Aufdecken.
- **Hilfe:** Themen „Das Heimkino“ (nur Erwachsene, mit Quellenangabe) und „Filmdatenbank verbinden“ (nur Admins).
- **Quellenangabe:** offizielles TMDB-Logo (`public/atelier/tmdb-logo.svg`), unverändert übernommen.

## 2026-12-21 · Lernspiel-Pitches v0.50.0

- **Neu, Entwurf:** zwei echte Vollbild-Spielansichten für die Lernspiel-Pitches Zahlen-Safari und Schatzcode.
- **Spielstruktur:** Kapitelabschluss bringt Sterne; schwere Schatzcode-Kapitel sind mit zwei Sternen markiert.
- **Datenschutz:** alle Screens verwenden ausschließlich Altersstufen und fiktive Demo-Inhalte.

## 2026-12-21 · Rücksitz-Quiz v0.49.0

- **Neu, Entwurf:** öffentlicher Design-Handoff für Setup, Frage, Ergebnis und Mobile-Frage.
- **Datenschutz:** alle Assets verwenden ausschließlich fiktive Demo-Personen und Beispielinhalte.
- **Quelle:** `mockups-source/games.html`; Referenzbilder 95–98 liegen in der Referenzablage.

Jede Änderung am SPOT (`design/atelier/`) steht hier, neueste oben. Umsetzende KIs lesen diese Datei vor jeder Phase.

## 2026-12-25 · Entwurf: Heimkino (nur für Erwachsene)

- **Neu, noch nicht freigegeben:** Spec 24, Mockups `heimkino*.html`, Referenzen 111–117. Branch `design/heimkino`. Nicht umsetzen, bis der Product Owner freigibt.
- **Idee:** Filme und Serien eintippen, der Rest kommt automatisch. Dringlichkeit in Flammen, Top 10 je Person und gemeinsam, Kinoabend mit Treffer, verdeckte Noten, Rückblick.
- **Menü:** ein Eintrag unter der neuen Gruppe „Freizeit“. Hilfe und Administration sollen dafür ins Profilmenü.
- **Datenschutz:** alle Titel, Plakate, Personen und Anbieter sind erfunden und selbst gezeichnet.

## 2026-12-24 · Umgesetzt: Die Tafel

- **Gebaut:** Spec 23 §12 mit Desktop, Tablet, Handy, Wand und Kinderansicht. Neuer Token-Block `cardOnly` (Navy nur für Karten), der Kontrast-Check prüft ihn mit.
- **Ergänzt beim Bauen:** kleine Schilder nebeneinander, wenn am Handy alle Kinder zu sehen sind. „Klack!“ steht am großen Bildschirm und über dem Ziel-Dialog oben. Sternestände werden nie negativ angezeigt.
- **Noch offen:** Bild an Aufgaben und Routinen (§6, §12.8 Schritt 4) und die Lob-Notiz „Was war gut?“ bei Regel-Magneten.

## 2026-12-24 · Freigabe: Die Tafel und der Kartenkasten

- **Freigegeben:** Spec 23 samt §12. Umsetzung auf Branch `feature/tafel`.
- **Nummern:** Bilder liegen jetzt unter 103–110, weil 95–102 schon für Spiele vergeben sind.

## 2026-12-24 · Entwurf: Die Tafel ersetzt die Magnettafel

- **Neu, noch nicht freigegeben:** Spec 23 §12, Mockups `tafel.*`, Referenzen 107–110. Wochenraster mit Magneten je Kind, Kinderschildern mit Ziel und Belohnung, Ansicht für Desktop, Wand, Handy und Kind.
- **Katalog:** von 92 auf 127 Karten erweitert, Referenzen 103–106 neu gerendert.
- **Schutz:** vertrauliche Karten (z. B. Töpfchen) nie an der Wand oder bei Geschwistern. Weiterhin kein Abzug, kein „verpasst“.
- **Datenmodell:** `board_cards`, `board_card_members`, `board_marks` statt `family_rules`.

## 2026-12-18 · Entwurf: Kartenkasten, Bild pro Aufgabe, Familienregeln

- **Neu, noch nicht freigegeben:** Spec 23, Mockups `kartenkasten*.html`, Referenzen 103–106. Branch `design/kartenkasten`. Nicht umsetzen, bis der Product Owner freigibt.
- **Kartenkasten:** 92 eigene Karten mit Bild in 7 Farbgruppen, Auswahl, „Für wen?“, „Als …“ (einmal, regelmäßig, in Routine), Sterne-Vorschlag, eigene Karten.
- **Bild pro Aufgabe:** Vorschlag `icon`-Feld (Emoji) an Aufgabe und Routinen-Schritt, Bild-Auswahl im Dialog.
- **Familienregeln:** Benehmen wird Regel statt Aufgabe. Nur Lob (+1 Bonus-Stern), nie Abzug, kein „Regel gebrochen“.
- **Neuer Akzent `navy`** für Benehmen, braucht bei Freigabe einen Token in `src/theme/`.

## 2026-12-18 · Freigegeben: Mein Tag, die Startseite für Kinder

- **Neu, freigegeben:** Spec 22, Mockups `meintag*.html`, Referenzen 91–94. Kinder (`CHILD`) sehen eigene Aufgaben zum Abhaken, ihr Sternenglas, den Tag als Zeitleiste, Schule, Essen und das Familienziel.
- **Ausgeblendet für Kinder:** Verwaltung, Geschwister-Sterne, Inhalte privater Elterntermine, Bearbeiten von Essen, Rezepten, Zielen und Album.
- **Entscheidungen (Spec 22 §12):** Album nur auf Desktop und Tablet, Wünsche nur anfragen, Abendmodus ab 18 Uhr.

## 2026-12-17 · Nur noch Atelier

- **Entfernt:** „Klassisch“ und „Morgenruhe“, der Umschalter und das Feld „Design“ in der Administration (Spec 06, 18 und 20 angepasst). Wer „Klassisch“ gewählt hatte, sieht automatisch Atelier.
- **Für neue Seiten:** Keine Abfrage des Designs mehr, kein `presetId`. `data-familyhub-preset='atelier'` steht fest in `index.html` und bleibt als Präfix im CSS.

## 2026-12-17 · Paket 5 abgenommen und in master

- **Abgenommen:** Haustür-Seiten, Rezept, Login-Feld und Atelier als Standard. Damit sind alle Seiten umgesetzt. Deploy steht noch aus.

## 2026-12-17 · Paket 5 zur Abnahme: Haustür, Rezept, Login-Feld, Standard

- **Gebaut:** `feature/atelier-paket-5` nach Spec 21, 09 §8, 08 §8 und 06 Phase 7. Vergleich `abnahme/00-sammelabnahme-paket-5.webp`.
- **Neu:** Gemeinsame Bausteine `HillScene`, `FamilyHouse`, `DoorPage`, `GateMessage`, `TileSelect` und `utils/shrinkImage`.
- **Login-Feld:** Es bleibt ein echtes Passwortfeld mit abgeschalteten Vorschlägen. Ein Textfeld mit verdeckter Schrift würde das Passwort Vorleseprogrammen im Klartext zeigen.
- **Browserleiste:** Die Farbe folgt der gewählten Darstellung statt der Systemeinstellung, weil „Hell“ die Vorgabe ist.
- **Ausgebessert:** Haushalt, Ziele, Erinnerungen und Aufgaben passen jetzt auch bei 1280 × 720.
- **Offen:** Raspberry-Pi-Test am echten Gerät nach dem Deploy.

## 2026-12-17 · Paket 4 abgenommen und in master

- **Abgenommen:** Hilfe und Administration. Deploy steht noch aus.

## 2026-12-17 · Paket 4 zur Abnahme: Hilfe und Administration

- **Gebaut:** `feature/atelier-paket-4` nach Spec 20. Vergleich `abnahme/00-sammelabnahme-paket-4.webp`.
- **Neu:** Gemeinsame Bausteine `ConfirmDialog`, `CopyField`, `SecretInput`, `BackLink` und `useActionFeedback`. `UndoToast` zeigt ohne `onUndo` eine reine Meldung.
- **Ergänzt:** Fällt ein Feld aus und ist sonst nichts gelb, heißt es „Fast alles läuft.“ Die Hilfe-Suche findet auch die Knopftexte.
- **Entfallen:** Die Geräte stehen nur noch unter „Familie“. „Morgenruhe“ ist nicht mehr wählbar, es bleiben Atelier und Klassisch.

## 2026-12-17 · Paket 3 abgenommen und in master

- **Abgenommen:** Familienziele, Schätze, Erinnerungen, Familie und Meine Einstellungen. Deploy steht noch aus.

## 2026-12-16 · Paket 3 zur Abnahme: Ziele, Schätze, Erinnerungen, Familie, Einstellungen

- **Gebaut:** `feature/atelier-paket-3` nach Spec 16, 17 und 18. Vergleich `abnahme/00-sammelabnahme-paket-3.webp`.
- **Neu:** Route `/settings` ersetzt den Dialog „Ansicht & Ruhezeiten“. Gemeinsame Bausteine `ActionMenu`, `SwitchRow`, `useCopy`, `useElementSize`.
- **Regel:** Klassennamen gelten für alle Seiten. Vor einer neuen `fh-…`-Klasse prüfen, ob es sie in `src/styles` schon gibt.

## 2026-12-16 · Paket 2 abgenommen und in master

- **Abgenommen:** Übersicht, Wandmodus, Haushalt und Listen. Deploy steht noch aus.

## 2026-12-16 · Paket 2 zur Abnahme: Übersicht, Wandmodus, Haushalt, Listen

- **Gebaut:** Vier Seiten auf `feature/atelier-paket-2` nach Spec 02, 15 und 19. Vergleich `abnahme/00-sammelabnahme-paket-2.webp`.
- **Neu:** Gemeinsame Bausteine in `src/components`, darunter `EntryRow`, `PersonPicker`, `PersonFilter`, `ColorPicker`, `useUndoable`. Neue Seiten verwenden zuerst diese Teile.
- **Farben:** `src/theme/paletteAccent.ts` liefert den Palettenton als `--accent-*` für Einkauf und Listen.

## 2026-12-16 · Sechs Seiten abgenommen und in master

- **Abgenommen:** Kalender, Aufgaben, Einkauf, Pinnwand, Schule und Essensplan, Vergleich `abnahme/00-sammelabnahme.webp`.
- **Erledigt:** Die Patches sind eingespielt und aus `fixes/` entfernt. Neue Branches starten von `master`.
- **Noch offen:** Deploy. Optik-Kleinkram steht auf der Karte „Feinschliff“.

## 2026-12-16 · Kalender abgenommen

- **Abgenommen:** Kalender (Spec 13), Stand 2192656, Vergleich `abnahme/33-kalender-2192656.webp`. Merge nach `master` ist freigegeben, Deploy noch nicht.

## 2026-12-16 · Fertige Patches für Aufgaben, Einkauf, Pinnwand, Schule und Kalender

- **Neu:** `fixes/aufgaben.patch`, `fixes/einkauf.patch`, `fixes/pinnwand.patch`, `fixes/schule.patch`, `fixes/kalender.patch`. Jeder Patch gehört auf den passenden `feature/atelier-…-fix`-Branch und erledigt die offenen Muss-Punkte.
- **Anwenden:** `git merge origin/master`, dann `git apply --3way design/atelier/fixes/<name>.patch`, dann `npm run build`.
- **Gemeinsam in allen Patches:** Tokens aus `fixes/fundament.css`, ein `UndoToast` (Stapel unten mittig, Countdown-Ring, Pause bei Hover). Einkauf und Pinnwand nutzen zusätzlich `useDeferredAction`. Die Teile sind identisch, die Branches lassen sich danach ohne Konflikt zusammenführen.
- **Geändert:** `fixes/fundament.css` macht Dialoge und Sheets deckend und deaktivierte Hauptknöpfe lesbar.
- **Kalender:** `kalender.patch` baut auf Stand 2192656 auf und bringt nur noch den gemeinsamen Teil. Vor dem Merge nach `master` anwenden.
- **Neu:** Soll/Ist-Bilder mit Patch: `abnahme/27-aufgaben-mit-patch.webp`, `21-einkauf-mit-patch.webp`, `15-pinnwand-mit-patch.webp`.

## 2026-12-16 · Dritter SPOT-Check Kalender, fertige CSS-Korrekturen

- **Neu:** `fixes/fundament.css` (fehlende Tokens und helle Schrift auf grünen Verlaufsflächen, gilt für alle Seiten) und `fixes/kalender.css`. Beide sind mit Demo-Daten hell und abends geprüft.
- **Neu:** Soll/Ist-Vergleich `abnahme/33-kalender-2d80e39.webp`, Stand vor diesen Korrekturen.
- **Regel:** Nur echte Fehler schicken eine Karte zurück. Optik-Kleinkram kommt gesammelt auf die Karte „Feinschliff“.

## 2026-12-16 · Zweiter SPOT-Check Essensplan

- **Neu:** Soll/Ist-Vergleich `abnahme/13-essensplan-1ef5e24.webp` (Branch `feature/atelier-essensplan-fix`, Demo-Daten). Noch nicht abnahmereif, die Befunde stehen auf der Trello-Karte. Spec 09 und Referenzen sind unverändert.

## 2026-12-16 · Zweiter SPOT-Check Kalender

- **Neu:** Soll/Ist-Vergleich `abnahme/33-kalender-5eac356.webp` (Branch `feature/atelier-kalender-fix`, Demo-Daten). Noch nicht abnahmereif, die Befunde stehen auf der Trello-Karte. Spec 13 und Referenzen sind unverändert.

## 2026-12-16 · Zweiter SPOT-Check Schule

- **Neu:** Soll/Ist-Vergleich `abnahme/39-schule-bd982fd.webp` (App-Code `master` bd982fd, Demo-Daten). Noch nicht abnahmereif, die Befunde stehen auf der Trello-Karte. Spec 14 und Referenzen sind unverändert.

## 2026-12-16 · Haustür: Einrichtung, Handy verbinden, geteilte Alben, 404

- **Neu (freigegeben):** `/setup`, `/join`, `/share`, `/album-share`, 404 und die Warteansichten, siehe `specs/21-haustuer.md`, `reference/86–90`, `mockups-source/haustuer*.html` mit `haustuer.css`, `haustuer.js`.
- **Idee:** Die Landschaft aus dem Login bekommt ein Haus. Jede Person bekommt ein Fenster in ihrer Farbe. Das Handy bekommt einen Schlüssel, Gäste bekommen Post, und wer sich verläuft, findet einen Wegweiser.
- **Freigegeben (`specs/21 §13`):** Die erste Person ist immer Admin. Gäste sehen nur an.
- **Mit beheben:** Die PIN-Sperre beim Familienalbum zeigt den falschen Text, und Netzfehler erscheinen als „abgelaufen“ (`specs/21 §9, §10`).
- **Vorschläge (gelten ohne Widerspruch):** E6–E13, zum Beispiel Zeitzone als Stadt.
- **Neue Tokens:** `house.*`. **Keine Änderung am Server.** `specs/02 §8` und `specs/06` verweisen auf Spec 21. Damit haben alle Seiten ein freigegebenes Design.

## 2026-12-16 · Hilfe & Administration

- **Neu (freigegeben):** `/help` und `/admin`, siehe `specs/20-hilfe-administration.md`, `reference/81–85`, `mockups-source/hilfe*.html` mit `hilfe.css`, `hilfe.js`.
- **Hilfe:** ein Faltblatt mit genau drei Schritten und Zeichnung je Thema, dazu eine Suche. Zehn Themen, zwei davon neu, alle Texte passen zum neuen Design.
- **Administration:** ein Schaltkasten mit sieben Lampen (läuft, braucht dich, aus). Darunter steht nur das gewählte Feld.
- **Freigegeben (`specs/20 §13`):** Grenzen für Gelb, neue Themen, Geräte nur noch auf der Familie-Seite.
- **Vorschläge (gelten ohne Widerspruch):** E6–E13, zum Beispiel Ferien in einem Blatt und verdeckte geheime Adressen.
- **Neue Tokens:** `lamp.ok`, `lamp.warn`, `lamp.off`. **Keine Änderung am Server.** `specs/02 §8` und `specs/06` verweisen auf Spec 20.

## 2026-12-15 · Listen

- **Neu (freigegeben):** `/lists`, siehe `specs/19-listen.md`, `reference/76–80`, `mockups-source/listen*.html` mit `listen.css`, `listen.js`.
- **Idee:** Jede Liste ist ein Heft in ihrer Farbe. Das gewählte liegt aufgeschlagen: links offene Punkte, rechts Fortschritt, Personen und Abgehaktes. Auf Tablet und Handy ist es ein Block mit Ringen oben.
- **Freigegeben (`specs/19 §12`):** nach Person filtern, „Nochmal benutzen“, Rückgängig beim Abhaken, Vorschau beim Anlegen.
- **Zuerst beheben:** Der Server lehnt die Atelier-Farben für Listen ab (422). `COLORS` in `FamilyListService.php` wird ergänzt, alte Farben bleiben gültig (`specs/19 §0`).
- **Vorschläge (gelten ohne Widerspruch):** E6–E12, zum Beispiel ein Regal, das beim Abhaken nicht springt.
- **Keine neuen Tokens, keine Änderung an Endpunkten oder Datenbank.** `specs/02 §8` und `specs/06` verweisen auf Spec 19.

## 2026-12-15 · Familie & Einstellungen

- **Neu (freigegeben):** `/family` und die neue Seite `/settings`, siehe `specs/18-familie-einstellungen.md`, `reference/70–75`, `mockups-source/familie*.html` mit `familie.css`, `familie.js`.
- **Idee:** Die Familie steht als gezeichnetes Bild vor dem Haus, jede Figur entsteht aus Farbe, Anfangsbuchstabe, Rolle und Alter. Die Wimpelkette zeigt die Geburtstage. Die Einstellungen zeigen eine Vorschau statt langer Listen.
- **Freigegeben (`specs/18 §12`):** eigene Einstellungsseite statt Dialog, Personen pausieren und entfernen, verbundene Geräte nur für Admins, Design-Preset bleibt in der Administration.
- **Vorschläge (gelten ohne Widerspruch):** E6–E13, zum Beispiel sofort speichern ohne Knopf und Schutz für den letzten Admin.
- **Keine neuen Tokens, keine Änderung an API oder Datenbank.** `specs/02 §8` und `specs/06` verweisen auf Spec 18.

## 2026-12-15 · Zweiter SPOT-Check Pinnwand und Aufgaben

- **Neu:** `abnahme/15-pinnwand-78fc0ec.webp` und `abnahme/27-aufgaben-5a13cb9.webp` (Soll | Ist, `feature/atelier-pinnwand-fix` und `feature/atelier-aufgaben-fix`).
- **Pinnwand:** noch nicht abnahmereif. „Abnehmen“ geht ohne Rückgängig sofort an den Server, Sheets und Dialoge sind durchsichtig.
- **Aufgaben:** noch nicht abnahmereif. Das Rückgängig im Board funktioniert, der Toast-Text ist aber unsichtbar. Auf dem Handy lässt sich keine neue Aufgabe anlegen.
- **Keine Änderung am Design.** Die Befunde stehen auf den Trello-Karten.

## 2026-12-15 · Zweiter SPOT-Check Einkauf

- **Neu:** `abnahme/21-einkauf-f4059c0.webp` (Soll | Ist, `feature/atelier-einkauf-fix`).
- **Ergebnis:** noch nicht abnahmereif. Löschen und „Erledigte entfernen“ gehen ohne Rückgängig sofort an den Server, der Toast ist unlesbar. Befunde stehen auf der Trello-Karte.
- **Keine Änderung am Design.**

## 2026-12-15 · Erinnerungen „Fotoabzüge“

- **Neu (freigegeben):** `/memories` und `/memories/:eventId`, siehe `specs/17-erinnerungen.md`, `reference/64–69`, `mockups-source/erinnerungen*.html` mit `erinnerungen.css`, `erinnerungen.js` und `bilder/` (gezeichnete Beispielfotos, nicht für die App).
- **Idee:** Alben sind Stapel aus Fotoabzügen, nach Jahren sortiert. Oben ein Rückblick („Vor einem Jahr“). Titelbilder werden ganz gezeigt, Text liegt nie auf Gesichtern.
- **Freigegeben (`specs/17 §12`):** Foto löschen mit 5 s Rückgängig, Album löschen nur nach Rückfrage, Link beenden gilt sofort, am Handy Kamera oder Galerie.
- **Vorschläge (gelten ohne Widerspruch):** E6–E11, zum Beispiel Familienlink mit 30 Tagen vorbelegt.
- **Eigenes Ticket:** kleine Vorschaubilder vom Server.
- **Keine neuen Tokens.** `specs/02 §8` und `specs/06` verweisen auf Spec 17. Die öffentlichen Freigabe-Seiten kommen später.

## 2026-12-15 · Ziele & Schätze

- **Neu (freigegeben):** `/goals` und `/rewards`, siehe `specs/16-ziele-schaetze.md`, `reference/58–63`, `mockups-source/sterne*.html` mit `sterne.css`, `sterne.js`.
- **Idee:** Das nächste Ziel ist ein Weg durch die Landschaft, jeder Schritt ein Trittstein. Jedes Kind hat ein Sternenglas, das Wunschregal zeigt, was schon reicht.
- **Freigegeben (`specs/16 §12`):** „Schritt geschafft“ und „Einlösen“ mit 5 s Rückgängig, keine API- oder DB-Änderung.
- **Vorschläge (gelten ohne Widerspruch):** E4–E10, zum Beispiel Löschen mit Rückgängig statt Rückfrage.
- **Nach der Freigabe ergänzt:** Detail-Ansicht für Ziel und Belohnung (dort wird auf Mobile bearbeitet und gelöscht). Im Demo-Ziel steht jetzt „bis 20. Dez“, passend zur Server-Reihenfolge nach Termin.
- **Keine neuen Tokens.** `specs/02 §8` und `specs/06` verweisen auf Spec 16.

## 2026-12-15 · Haushalt „Unser Zuhause“

- **Neu (freigegeben):** Haushaltsseite `/household`, siehe `specs/15-haushalt.md`, `reference/52–57` (Desktop hell/Abend, Mobile hell + Abend, Tablet 800 × 1280, Zustände & Rechte, Maßreferenz), `mockups-source/haushalt*.html` mit `haushalt.css`, `haushalt.js`.
- **Idee:** Haus mit 6 Zimmern, eins pro Bereich. Licht an = hier ist etwas dran. Zimmer filtern die Liste.
- **Freigegeben (`specs/15 §12`):** Kinder sehen alles und haken nur eigene ab, Abhaken und Löschen mit 5 s Rückgängig, keine API- oder DB-Änderung.
- **Vorschläge (gelten ohne Widerspruch):** E4–E8, zum Beispiel Personen-Filter wirkt auch auf das Haus.
- **Keine neuen Tokens.** `specs/02 §8` und `specs/06` verweisen auf Spec 15.

## 2026-12-15 · Wandmodus: Nacht-Regel festgelegt

- **Geklärt (freigegeben):** Der Nachtplan zeigt nur die Nachtuhr. „Tagesansicht für 30 Minuten“ zeigt die gedimmte Tafel aus `reference/05`, nicht die helle Ansicht. Siehe `specs/02 §7`, Checkliste in `specs/07` angepasst. Die offene Frage aus dem SPOT-Check ist damit erledigt.

## 2026-12-15 · SPOT-Check Wandmodus

- **Neu:** Soll/Ist-Vergleich `abnahme/02-wandmodus-db36b33.webp` (Branch `feature/atelier-schule`, Demo-Daten). Die Befunde stehen auf der Trello-Karte „Wandmodus · Ref 02, 05“. Specs und Referenzen sind unverändert.
- **Offen:** Ob der Nachtplan nur die Uhr oder die gedimmte Tafel aus `reference/05` zeigt, entscheidet der Product Owner.

## 2026-12-15 · Rezept (Zutaten, Foto, Detail-Ansicht) und Geheimfeld

- **Neu (freigegeben):** `specs/09 §8` mit `reference/45–51` und `mockups-source/rezept.html` (`rezept-bild.js` ist nur die gezeichnete Beispielgrafik). Zutaten mit Menge und Einheit, „Im Laden“ statt „Bereich“, große Symbole, Foto je Gericht, neue Detail-Ansicht mit Portionen-Umrechnung.
- **Neu (freigegeben):** `specs/08 §8` `SecretField`: keine Passwort-Vorschläge des Browsers mehr. Das Aussehen bleibt. Der Lösungsweg ist noch nicht getestet, Codex prüft ihn zuerst.
- **API/DB-Änderung nur für das Foto:** neue Migration, Speicherordner, Routen, Sicherung. Zusätzlich wird `scaleQuantity` bei Spannen korrigiert.
- **Geändert:** `specs/09` §1 und Rezept-Ansicht in §3 verweisen auf §8. `specs/08` §1 und §3 verweisen auf §8.
- Brand Guide: Abschnitt „10 Essensplan“ zeigt die neuen Bilder.

## 2026-12-15 · SPOT-Check Kalender, Aufgaben, Schule

- **Neu:** Soll/Ist-Vergleiche `abnahme/33-kalender-49f490b.webp` und `abnahme/39-schule-49f490b.webp` (App-Code `master` 49f490b) sowie `abnahme/27-aufgaben-8613942.webp` (Branch `feature/atelier-aufgaben`), alle mit Demo-Daten. Die Befunde stehen auf den Trello-Karten. Specs und Referenzen sind unverändert.

## 2026-12-15 · SPOT-Check Essensplan, Pinnwand, Einkauf

- **Neu:** Soll/Ist-Vergleiche `abnahme/13-essensplan-8fc759b.webp`, `abnahme/15-pinnwand-8fc759b.webp` und `abnahme/21-einkauf-8fc759b.webp` (App-Code `master` 8fc759b, Demo-Daten). Die Befunde stehen auf den Trello-Karten. Specs und Referenzen sind unverändert.

## 2026-12-14 · SPOT-Check Login

- **Neu:** Ordner `abnahme/` für Soll/Ist-Vergleiche gebauter Seiten. Erster Vergleich: `abnahme/08-login-578b39c.webp` (Branch `feature/atelier-login-qa-fix`, Commit 578b39c, Demo-Daten). Die Befunde stehen auf der Trello-Karte „Login · Spec 08“. Zweiter Vergleich: `abnahme/01-uebersicht-8fc759b.webp` (Übersicht + Shell, Stand `master` 8fc759b).

## 2026-12-14 · Schule „Ranzen“

- **Neu (freigegeben):** Schulseite `/school`, siehe `specs/14-schule.md`, `reference/39–44` (Desktop hell/Abend, Mobile hell + Abend, Tablet 800 × 1280, Zustände & Rechte, Maßreferenz), `mockups-source/schule*.html` mit `schule.css`, `schule.js`, `schule-grid.js`, `schule-form.js`.
- **Keine neuen Tokens, keine API-Änderung:** Die 6 Server-Fachfarben werden auf die Palette gemappt. Rechte wie im Server (Stundenplan nur Erwachsene, Kinder nur eigene Einträge).
- **Vorschläge (`specs/14 §12`, gelten ohne Widerspruch):**
  - Karte „In den Ranzen“
  - Löschen mit 5 s Rückgängig
  - Frist „nächste Stunde“
  - Bearbeiten-Modus für den Stundenplan
  - Geschwister nur lesen
  - Mobile Überblick / Stundenplan
- **Geändert:** `specs/02` §8 (Schule) und `specs/06` Phase 6 Punkt 6 verweisen auf `specs/14`. `status.js`: Schule freigegeben.
- Brand Guide: neuer Abschnitt „15 Schule“, Screens jetzt 16, Technik 17.

## 2026-12-13 · Kalender „Wochenblatt“

- **Neu (freigegeben):** Kalenderseite `/calendar`, siehe `specs/13-kalender.md`, `reference/33–38` (Desktop hell/Abend, Mobile hell + Abend, Tablet 800 × 1280, Ansichten/Zustände-Board, Maßreferenz), `mockups-source/kalender*.html` mit `kalender.css`, `kalender-form.css`, `kalender.js`, `kalender-grid.js`, `kalender-form.js`.
- **Keine neuen Tokens, keine API-Änderung:** Farben weiter über `eventColors()`/`resolveMemberColor()`, Privat-Maskierung und Rechte wie im Server.
- **Vorschläge (`specs/13 §12`, gelten ohne Widerspruch):** Zeitleiste = Spalte je Person, Löschen mit 5 s Rückgängig statt `window.confirm`, Serien-Hinweis, erst Vorschau dann Bearbeiten, Duplizieren, Mobile Liste · 3 Tage · Monat, Termine ohne Person zählen zum Kalender-Besitzer.
- **Geändert:** `specs/02` §8 (Kalender) und `specs/06` Phase 6 Punkt 1 verweisen auf `specs/13`. `specs/13` hat Vorrang. `status.js`: Kalender freigegeben.
- Brand Guide: neuer Abschnitt „14 Kalender“, Screens jetzt 15, Technik 16.

## 2026-12-13 · Umsetzungsstand & Trello-Ablauf

- **Neu:** `status.js` ist die eine Übersicht, welcher Screen gestaltet, gebaut, in Abnahme oder noch ohne Design ist. Gepflegt von Claude.
- **Neu:** Brand Guide Abschnitt „Stand“ zeigt `status.js` als Tabelle.
- **Ablauf:** Trello-Board „Familyhub“, eine Karte je Screen: Aufgaben → Claude (Design) → Codex (Umsetzung) → Abnahme → Done. Jede KI schreibt mit eigenem Account.

## 2026-12-13 · Aufgaben & Routinen „Tageslauf“

- **Neu (freigegeben):** Aufgabenseite `/tasks`, siehe `specs/12-aufgaben.md`, `reference/27–32` (Desktop hell/Abend, Tablet 800 × 1280, Mobile hell + Abend, Zustände-Board, Maßreferenz), `mockups-source/aufgaben*.html` mit `aufgaben.css` und `aufgaben.js`.
- **Keine neuen Tokens:** Zuständigkeit über `member.palette` (`resolveMemberColor()`), Sterne/Überfällig/Wichtig über bestehende `chip`- und `urgent`-Tokens.
- **API, Hooks, Typen und DB bleiben.** Vom Product Owner bestätigt (`specs/12 §12`): Rückgängig per verzögertem Senden (`useDeferredComplete`), Aufgaben bearbeiten/löschen über die bestehenden Endpunkte (neu im Frontend: `updateTask`, `deleteTask`, `useUpdateTask`, `useDeleteTask`), nur „Wichtig“ als Chip, Personen-Filter, Sterne-Karte nur Kinder, Tageszeit-Grenzen 12/18 Uhr.
- **Geändert:** `specs/02` (`TaskRow`, §8 Aufgaben/Routinen) und `specs/06` Phase 6 Punkt 2 verweisen auf `specs/12`. `specs/12` hat Vorrang.
- Brand Guide: neuer Abschnitt „13 Aufgaben“, Screens jetzt 14, Technik 15.

## 2026-12-12 · Einkauf „Marktzettel“

- **Neu (freigegeben):** Einkaufsseite `/shopping`, siehe `specs/11-einkauf.md`, `reference/21–26` (inkl. Zustände-Board und Maßreferenz), `mockups-source/einkauf*.html` mit `einkauf.css` und `einkauf.js`.
- **Keine neuen Tokens:** Listenfarben werden per `listAccent()` auf `member.palette` abgebildet. DB-Werte bleiben.
- **Neu in der Oberfläche (vom Product Owner bestätigt, §12):** Notiz anzeigen/bearbeiten, Artikel bearbeiten über neuen Hook `useUpdateShoppingItem` (bestehende API), Rückgängig nach Abhaken, verzögertes Löschen mit 5 s Rückgängig.
- **Geändert:** `specs/02` (`ShoppingItem`, `QuickAddField`, §8 Einkauf) und `specs/06` Phase 6 Punkt 3 verweisen auf `specs/11`. `specs/11` hat Vorrang.
- Brand Guide: neuer Abschnitt „12 Einkauf“, Screens jetzt 13, Technik 14.

## 2026-12-12 · Pinnwand „Zettelwand“

- **Neu (freigegeben):** Pinnwand-Seite `/notes`, siehe `specs/10-pinnwand.md`, `reference/15–20` (inkl. Zustände-Board und Maßreferenz), `mockups-source/pinnwand*.html` mit `pinnwand.css` und `pinnwand.js`.
- **Neu in Tokens:** Zettelpapier `note.plum` und `note.blush` (hell/dunkel/nacht) in `atelier.tokens.json` und `--fh-note-plum` / `--fh-note-blush` in `atelier.css`, damit alle 6 gespeicherten Notizfarben ein Papier haben. DB-Werte bleiben.
- **Geändert:** `specs/02` (`StickyNote`, `PinboardCard`, §8 Pinnwand) und `specs/06` Phase 6 Punkt 5 verweisen auf `specs/10`. `specs/10` hat Vorrang.
- Brand Guide: neuer Abschnitt „11 Pinnwand“, Screens jetzt 12, Technik 13.

## 2026-12-12 · Essensplan „Wochentisch“

- **Neu (freigegeben):** Essensplan-Seite, siehe `specs/09-essensplan.md`, `reference/13–14`, `mockups-source/essensplan.html` und `essensplan-mobile.html`.
- **Geändert:** `specs/02` §8 (Essensplan/Rezepte) verweist jetzt auf `specs/09`, `specs/06` Phase 6 Punkt 4 ebenso. `specs/09` hat Vorrang.
- Brand Guide: neuer Abschnitt „10 Essensplan“, Screens jetzt 11, Technik 12.

## 2026-12-11 · Referenzbilder als WebP

- **Geändert:** `reference/01–12` sind jetzt `.webp` statt `.png` (Qualität 92, optisch gleich, 24 MB → 3,6 MB). Inhalt unverändert. Verweise in `ansicht.html`, `README.md`, Master-Prompt und Specs sind angepasst.
- Eigene Skripte oder Visual-QA, die auf `reference/*.png` zeigen, bitte auf `.webp` umstellen.

## 2026-12-11 · SPOT im Repo

- **Neuer Ort:** Der SPOT liegt ab jetzt auf `master` unter `design/atelier/`. Eigene Kopien in Feature-Branches löschen.
- **Neu:** Login „Willkommen zuhause!“, siehe `specs/08-login.md`, `reference/08–12`, `mockups-source/login.html`, `START-NACHRICHT-LOGIN.md`.
- **Neu:** `ansicht.html` ist der Brand Guide (Logo, Farbe, Schrift, Formen, Bausteine, Icons, Bewegung, Ton, Login, Screens).
- **Geändert:** Alle Personennamen in Mockups und Referenzbildern sind Demo-Namen (Jonas, Miriam, Paul, Lina, Ida). Inhaltlich hat sich an den Screens nichts geändert.
- **Geändert:** In `specs/06` ist der Login aus Phase 6 herausgenommen, er wird separat nach `specs/08` gebaut.

## 2026-12-09 · v1.0

- Freigabe des Designs „Atelier“: Referenzen 01–07, Tokens, Specs 01–07, Assets, Tools.
