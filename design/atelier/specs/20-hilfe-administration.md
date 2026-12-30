# 20 · Hilfe „Das Faltblatt“ und Administration „Der Schaltkasten“

> **Änderung 17.12.2026:** Das Feld „Design“ ist entfallen, weil es nur noch Atelier gibt. Der Schaltkasten hat **sechs** Felder (Tablet drei je Reihe). Wo unten „sieben“ steht, gilt sechs.
>
> **Änderung 30.12.2026:** Siebtes Feld „Anrufe“ (Spec 31), Tablet vier je Reihe.

Vom Product Owner am 16.12.2026 freigegeben (Bilder 81–85 und E1–E5 in Abschnitt 13). E6–E13 sind Detail-Vorschläge von Claude und gelten, solange der Product Owner nicht widerspricht.

**Verbindliche Bilder:**
- `reference/81-hilfe-admin-desktop-1920x1080.webp`: Hilfe hell (Admin) und Abend (Kind), Administration hell und Abend mit drei gelben Lampen
- `reference/82-hilfe-admin-mobile-390x844.webp`: beide Seiten, Liste und geöffnetes Thema bzw. Feld
- `reference/83-hilfe-admin-tablet-800x1280.webp`: beide Seiten hell und Abend
- `reference/84-hilfe-admin-zustaende.webp`: alle sieben Felder, Dialoge, Suche, neu, Laden, Fehler, ohne Rechte
- `reference/85-hilfe-admin-masse.webp`: **Maßreferenz**

**Mockup-Quellen:** `mockups-source/hilfe.html`, `hilfe-tablet.html`, `hilfe-mobile.html`, `hilfe-masse.html`. Gemeinsam: `hilfe.css`, `hilfe.js`.
Parameter: `?seite=admin`, `&b=google|links|ferien|push|wand|sicherung|design`, `&thema=<id>`, `&theme=dark`, `&as=paul`. Zustände `&state=suche|nichts|warn|neu|setup|link|ferien|holen`, nur Mobile zusätzlich `load|error|kein`.

Werte daraus ablesen, den Code nicht kopieren.
**Routen:** `/help` · `src/features/help/` und `/admin` · `src/features/admin/`.

## 0. Was bleibt

**Am Server ändert sich nichts.** Alle Endpunkte unter `/admin/…`, die Bestätigungswörter, Prüfungen und Rechte bleiben, wie `docs/API.md` sie beschreibt.

- **Hilfe** bleibt statisch. Es wird nicht gespeichert, wer was liest.
- **Anker** `/help#<id>` bleiben gültig: `basics`, `calendar`, `mobile`, `google-calendar`, `holidays`, `push`, `backups`, `archive`. Neu: `undo`, `rights`.
- **Geräte** stehen laut Spec 18 auf der Familie-Seite. `DeviceManagerCard` fällt in `/admin` weg, **sobald Spec 18 auf `master` ist**, vorher nicht.
- **Hell und dunkel** stehen laut Spec 18 in den Einstellungen, ebenfalls erst danach hier entfernen. Das Design „Atelier / Klassisch“ bleibt hier (Spec 18 E5).

## 1. Ziel und Nutzungsszenario

- **Hilfe:** „Wie ging das noch mal?“ in unter einer Minute beantworten, auch für Kinder.
- **Administration:** Auf einen Blick sehen, ob alles läuft. Nur wenn eine Lampe gelb ist, gibt es etwas zu tun.

## 2. Informationsarchitektur

```
/help
├─ Kopf: „Hilfe · 10 Anleitungen“ · „So geht das.“
├─ Themen: Suche · Für alle · Nur für Admins
└─ Faltblatt: Symbol, Titel, Satz · [Zur Seite] · drei Schritte · Als Nächstes · Quellcode, Lizenz

/admin
├─ Kopf: „Administration · 7 von 7 laufen“ · „Alles läuft rund.“
├─ Schaltkasten: sieben Felder mit Lampe
└─ Das angetippte Feld: links der Inhalt, rechts Verbindung, Archiv oder Einstellungen
```

- Das Thema steht im Anker (`/help#calendar`). Ohne Anker: `basics`. Das Mockup zeigt `calendar` nur als Beispiel. Unbekannte oder nicht erlaubte Themen fallen still auf `basics` zurück.
- Das Feld steht in der URL: `/admin?feld=google|links|ferien|nachrichten|wand|sicherung|design`. Ohne Parameter ab 600 px: das erste gelbe Feld, sonst `google`.
- Mobil zeigt die Adresse ohne Anker bzw. Parameter die Liste, mit Anker das Thema oder Feld. „Zurück“ im Browser führt zur Liste.
- `?google=connected|error` öffnet das Feld Google und zeigt die Meldung als Toast. Danach den Parameter aus der URL entfernen.
- `ContextHelpLink` bleibt: als Fragezeichen 44 neben dem Titel eines Feldes, Ziel ist das passende Thema.
- Der Link „Verbindung einrichten“ auf der Übersicht führt zu `/admin?feld=google`.

## 3. Desktop-Aufbau (≥ 1200)

Referenz `81`, Maße `85`. Sidebar 288 · Abstand 28 · Inhalt 1548 · Titel 46.

**Hilfe:** Themen 340 breit (Glas), Suche 50, Zeilen 52. Daneben die Karte 1186 mit Symbolfläche 62, Titel 42 und Faltblatt 1116 × höchstens 580.
- **Faltblatt:** drei gleich breite Flächen aus Papier. Ober- und Unterkante sind je Fläche 16 schräg geschnitten (`clip-path`), die Knicke sind sanfte Verläufe. Ziffer 62, Zeichnung 340, Überschrift 21, Text 16,5.
- Unten „Als Nächstes“ 60 hoch und der Hinweis zur freien Software.

**Administration:** Schaltkasten 1548 × 231, Innenabstand 24/28, vier Zierschrauben. Sieben Felder in einer Reihe, je 205 × 183, Abstand 10, Lampe 84.
- Das gewählte Feld hat einen Rahmen 3 in `action.primary`.
- Darunter die Karte, **so hoch wie ihr Inhalt**: Lampe 66, Titel 36, Satz, Aktion rechts. Zwei Spalten 1,35 : 1, Abstand 36, rechts eine abgesetzte Fläche mit Radius 22.

## 4. Tablet- und Mobile-Aufbau

**Tablet 600–1199 (Referenz `83`):** Rand 28, Titel 40. Themen zweispaltig über dem Faltblatt. Nach dem Antippen rollt die Seite zum Faltblatt. Schaltkasten mit 4 + 3 Feldern, Lampe 60, darunter das Feld einspaltig. Touch-Flächen 52.

**Mobile < 600 (Referenz `82`):**
- Titel 34. Erst die Liste (Themen 50, Felder 68 mit Lampe 46), dann eine eigene Ansicht mit „‹ Hilfe“ bzw. „‹ Administration“ (44 hoch).
- Das Faltblatt steht hochkant: drei Flächen untereinander, Zeichnung 128 links, Text rechts, Radius 20.
- Die Hauptaktion eines Feldes steht volle Breite unter dem Titel, 48 hoch.
- Dialoge sind Bottom-Sheets. Der Toast steht über der Tab-Leiste.

## 5. Abend- und Nachtmodus

- **Abend (`semantic.dark`):** Papier und Felder dunkelgrün, Zeichnungen mit hellen Linien (`sage.night`). Die Lampen leuchten weiter, ihr Symbol bleibt dunkel.
- **Nacht (`semantic.night`):** kein Blur, kein Schatten, **kein Schein um die Lampen**. Grün und Gelb gedimmt.
- Kontraste ≥ 4,5 : 1 für Text, ≥ 3 : 1 für Symbole auf Lampen, Rahmen und Schalter.

## 6. Komponentenliste (je < 200 Zeilen, lesbar formatiert)

| Komponente | Ebene | Aufgabe | Ersetzt |
|---|---|---|---|
| `useHelpTopic` | hook | Thema aus dem Anker, Suche, Rechte | Logik in `HelpPage` |
| `HelpIndex` | organism | Suche und Themen | – |
| `HelpLeaflet`, `HelpStep` | organism / molecule | Faltblatt, ein Schritt | `HelpTopicCard` |
| `HelpScene` | atom | Zeichnung aus Rahmen, Symbol und Marke | – |
| `useAdminStatus` | hook | sieben Lampen, Überschrift, Zähler | – |
| `FuseBox`, `FuseModule`, `StatusLamp` | organism / molecule / atom | Schaltkasten, Feld, Lampe | – |
| `AdminPanel` | template | Kopf mit Aktion, zwei Spalten | einzelne Karten |
| `GooglePanel`, `GoogleSetupWizard` | organism | Kalender, Verbindung, sechs Schritte | `GoogleConnectionCard`, `GoogleSetupDialog` |
| `CalendarLinksPanel`, `CalendarLinkForm` | organism | iCal-Links | `CalendarSourceCard`, `CalendarSourceDialog` |
| `HolidayPanel`, `HolidayForm` | organism | Ferien | `HolidayAssistantCard`, `HolidayAssistantDialog` |
| `PushPanel` | organism | Weg der Nachrichten, Wecker | `PushSchedulerCard` |
| `WallPanel` | organism | Vorschau, Gruß, Wetter, Fotos | `WallPresentationCard`, `WallPresentationDialog` |
| `BackupPanel`, `ArchiveBox`, `RestoreDialog` | organism | Sicherungen, Archiv, Zurückholen | `BackupManagerCard`, `PortableArchiveCard`, beide Restore-Dialoge |
| `DesignPanel` | organism | Atelier oder Klassisch | `AppearanceSettingsCard` |

Die vorhandenen Hooks und API-Dateien bleiben die einzige Datenquelle. `AdminPage` schrumpft auf Kopf, Kasten und das gewählte Feld.

## 7. Die Lampen

Alle Werte kommen aus Antworten, die es heute schon gibt. Text unter dem Namen: Zustand in höchstens drei Worten.

| Feld | Grün | Gelb | Grau |
|---|---|---|---|
| **Google Kalender** | verbunden, alle aktiven Kalender ohne Fehler: „3 Kalender · vor 4 Min.“ | ein aktiver Kalender hat `ERROR`: „1 antwortet nicht“. Eingerichtet, aber nicht angemeldet: „Anmeldung offen“ | „nicht eingerichtet“, oder kein Kalender aktiv: „alles aus“ |
| **Kalender-Links** | „2 Links · vor 9 Min.“ | ein aktiver Link hat `ERROR`: „1 antwortet nicht“ | „keine Links“ |
| **Ferien** | Name des Bundeslands | – | „nicht eingerichtet“ |
| **Nachrichten** | Wecker in der letzten Stunde: „4 Geräte · vor 3 Min.“ | `lastDispatchAt` älter als 60 Minuten: „steht seit 2 Tagen“ | nie geklingelt: „Wecker fehlt“, oder `active` = 0: „kein Gerät“ |
| **Wandmodus** | „5 Fotos · Wetter an“ | – | nie, er läuft auch ohne Fotos |
| **Sicherung** | neueste höchstens 30 Tage alt: „von gestern“ | älter als 30 Tage: „34 Tage alt“, oder „noch keine“ | – |
| **Design** | „Atelier“ oder „Klassisch“ | – | – |

- **Das Alter eines Kalenders ist kein Fehler.** Kalender werden nur abgeglichen, wenn jemand den Kalender öffnet. Gelb macht allein `lastSyncStatus = ERROR`. Ausgeschaltete Kalender zählen nicht.
- **Sicherung:** Es zählt die neueste, egal aus welchem Grund sie entstand. Nur dieser Server, keine heruntergeladenen Kopien.
- Beide Grenzen (60 Minuten, 30 Tage) stehen als benannte Konstanten an einer Stelle.
- Ein Feld, dessen Daten nicht laden: graue Lampe, „nicht erreichbar“. Die anderen Felder bleiben benutzbar.
- **Überschrift:** „Alles läuft *rund.*“ ohne Gelb, sonst „Eins braucht *dich.*“, „Zwei brauchen *dich.*“ bis „Vier brauchen *dich.*“. Ist kein Kalender eingerichtet und noch nie gesichert: „Los *geht’s.*“
- **Zeile darüber:** „7 von 7 laufen“ (Grün gezählt), bei „Los geht’s“ „4 Felder sind noch aus“.
- Die Überschrift erscheint erst, wenn alle Felder geantwortet haben. Bis dahin „Administration“. Nie kurz Grün zeigen und dann auf Gelb springen.

## 8. Die sieben Felder

**Google Kalender**
- Zeile je Kalender: Farbe, Name, „Hauptkalender“ oder „nur lesen“, letzter Abgleich, [Abgleichen], Schalter. Fehler steht als Klartext in der Zeile.
- „Verbindung prüfen“ ruft `verify` auf. Ergebnis als Toast, Fehler je Kalender in dessen Zeile.
- **Einrichten** in sechs Schritten mit den heutigen Texten aus `GoogleSetupDialog`: Projekt und Calendar API · App-Angaben · Zielgruppe und Testnutzer · Berechtigungen · Schlüssel erstellen · Zugangsdaten eintragen. Ein Schritt je Ansicht, Links öffnen in neuem Tab, der Stand bleibt beim Wechsel erhalten.
- Der Hinweis auf ablaufende Anmeldungen im Testmodus bleibt in Schritt 3, die beiden Berechtigungen mit Kopier-Knopf in Schritt 4.
- Das Client-Secret nutzt das gemeinsame Feld `SecretField` (Branch `feature/atelier-login-feld`), sobald es auf `master` ist.
- Nach Schritt 6: „Sicher speichern“, danach sofort [Mit Google anmelden].
- „Trennen“ fragt nach: „Die Termine bei Google bleiben.“

**Kalender-Links** (iCal, nur lesen)
- Formular: Name, geheime Adresse, Farbe (8 aus `memberColors`), beim Bearbeiten zusätzlich [Entfernen] mit Rückfrage. Die Adresse ist dann leer mit „Leer lassen, um die Adresse zu behalten.“
- Öffentliche Google-Adresse (`/public/basic.ics`): Hinweis wie heute.
- Neue Links sind sofort an. Das Feld „Anzeigename“ ist leer, nicht „Google Kalender“.

**Ferien**
- „Ändern“ öffnet ein Blatt statt drei Schritten: Bundesland, zwei Schalter, Vorschau des jeweils nächsten Eintrags aus `preview`. Gespeichert wird erst mit „Übernehmen“.
- Die Schalter in der Karte speichern sofort (`PUT /admin/holidays`). Der letzte eingeschaltete lässt sich nicht einfach ausschalten: Rückfrage „Ferien ganz entfernen?“ und dann `DELETE`.

**Nachrichten**
- Drei Stationen: Wecker → FamilyHub → Geräte. Die Station, die klemmt, ist gelb.
- „Jetzt prüfen“ ruft `dispatch` auf. Toast: „2 Nachrichten verschickt“, „Gerade war nichts fällig“ oder „1 Nachricht kam nicht an“.
- Die geheime Adresse steht **nie ganz sichtbar** auf dem Bildschirm: Token als Punkte, [Kopieren] kopiert die echte. Scheitert das Kopieren, erscheint sie einmalig in einem markierten Feld.

**Wandmodus**
- Vorschau 16 : 9 mit erstem Foto, Gruß und Wetter. Der Gruß ändert sich beim Tippen sofort.
- Gruß, Wetter und Ort speichern gemeinsam: [Speichern] erscheint unter den Feldern, sobald etwas geändert ist. Wetter aus blendet den Ort aus.
- Fotos: hinzufügen sofort, höchstens 8 (bei 8 fehlt das Plus). Löschen über × 44 in der Ecke (bei Hover und Fokus, am Touchgerät immer), Toast 5 s mit Rückgängig, gesendet erst danach.

**Sicherung**
- Höchstens 5 Zeilen, danach [Alle anzeigen]. Grund in Alltagssprache: „von Hand“, „vor einem Update“, „vor dem Zurückholen“. Prüfsumme nur als Tooltip.
- **Zurückholen:** Dialog mit Datum, Hinweis auf die automatische Sicherung und Eingabe von WIEDERHERSTELLEN. Der Knopf ist erst bei exakter Eingabe aktiv. Danach deckende Ansicht „Wir holen den Stand zurück …“ und Neuladen wie heute.
- **Komplettarchiv:** drei Haken für Enthaltenes und deutlich „Albumfotos und Videos fehlen noch“. Diese Zeile erst entfernen, wenn das eigene Ticket dafür fertig ist.
- „Archiv einspielen“ verlangt ARCHIV WIEDERHERSTELLEN, „Sicherung einspielen“ (`.sqlite`) WIEDERHERSTELLEN. Erst Datei wählen, dann derselbe Dialog mit Dateiname und Größe.
- `pendingRestore`: Hinweis oben im Feld, alle Einspiel-Knöpfe gesperrt.

**Design**
- Zwei Vorschaubilder, gilt sofort und nur auf diesem Gerät. Darunter der Weg zu „Meine Einstellungen“.

## 9. Die Hilfe-Themen

Jedes Thema hat **genau drei Schritte** mit Überschrift und höchstens zwei kurzen Sätzen. Die verbindlichen Texte stehen in `mockups-source/hilfe.js` (`TOP`).

| Anker | Thema | Wer | Knopf führt zu |
|---|---|---|---|
| `basics` | Schnell zurechtfinden | alle | `/` |
| `calendar` | Kalender gemeinsam nutzen | alle | `/calendar` |
| `mobile` | FamilyHub aufs Handy | alle | `/family` |
| `undo` | Vertippt? Zurückholen | alle | – |
| `rights` | Wer darf was? | alle | `/family` |
| `google-calendar` | Google Kalender verbinden | Admin | `/admin?feld=google` |
| `holidays` | Ferien und Feiertage | Admin | `/admin?feld=ferien` |
| `push` | Nachrichten aufs Handy | Admin | `/admin?feld=nachrichten` |
| `backups` | Daten sichern | Admin | `/admin?feld=sicherung` |
| `archive` | Umzug auf einen neuen Server | Admin | `/admin?feld=sicherung` |

- **Suche:** durchsucht Titel, Satz und alle Schritte, ohne Groß/Klein und mit „ue“ = „ü“. Treffer im Titel werden markiert. Das offene Faltblatt bleibt beim Tippen stehen, Enter öffnet den ersten Treffer.
- **Zeichnungen** bestehen aus fünf Rahmen (Handy, Bildschirm, Kalender, Blatt, Server), einem Symbol und einer Marke. Nur das Kalender-Thema hat drei eigene. Keine Bildschirmfotos, die veralten.
- Jede Änderung einer Funktion prüft künftig auch ihren Hilfetext.

## 10. Zustände und Rechte

| Zustand | So sieht es aus |
|---|---|
| Administration lädt | Kopf ohne Zahlen, Kasten mit sieben Skelett-Feldern. Kein zentraler Spinner |
| Alles nicht erreichbar | „Das hat nicht geklappt.“ + [Nochmal versuchen] |
| Ein Feld nicht erreichbar | graue Lampe, im Feld Meldung + [Nochmal] |
| Keine Admin-Rechte | „Psst, *geheim.*“ + „Das ist der Technikraum.“ + [Zur Übersicht]. **Keine** Anfrage an `/admin/…` |
| Suche ohne Treffer | „Dazu haben wir nichts.“ + [Suche leeren] |
| Aktion läuft | Knopf zeigt den Vorgang („Sichert …“), kein doppeltes Absenden |
| Aktion gescheitert | Toast im Fehlerstil mit Server-Text, Schalter springt zurück |

| Was | Admin | Elternteil | Kind |
|---|---|---|---|
| Hilfe „Für alle“ | ja | ja | ja |
| Hilfe „Nur für Admins“ | ja | nein, auch nicht in der Suche | nein |
| Administration, Eintrag in der Navigation | ja | nein | nein |

- Alle `window.confirm` in diesen Bereichen werden durch den gemeinsamen Dialog ersetzt. [Behalten] bzw. [Abbrechen] hat den Fokus.
- **Geheimnisse:** Client-Secret, Push-Adresse und iCal-Adressen erscheinen nie im Klartext, in Fehlermeldungen oder in der Konsole.

## 11. Responsive Breakpoints, Tokens

| Breite | Hilfe | Schaltkasten | Feld |
|---|---|---|---|
| ≥ 1600 | 340 + Faltblatt | 7 in einer Reihe, Lampe 84 | zwei Spalten |
| 1200–1599 | 290 + Faltblatt, Ziffer 46, Text 15 | 7 in einer Reihe, Lampe 64, Text 13 | zwei Spalten, Abstand 24 |
| 600–1199 | Themen zweispaltig, darunter Faltblatt | 4 + 3 | einspaltig |
| < 600 | Liste, dann eigene Ansicht | Liste | eigene Ansicht |

**Neue Tokens** (nur in `src/theme/`, für hell, Abend und Nacht): `lamp.ok`, `lamp.warn`, `lamp.off`, jeweils Fläche, Symbol und Schein. Werte aus `hilfe.css` (`.lmp`). Alles andere aus vorhandenen Tokens: Papier `surfaceSolid`, Ziffern `clay.text`, Auswahl `action.primary`, Trennen und Entfernen `status.error`.

## 12. Accessibility und Abnahme

- **Lampen nie nur über Farbe:** Der Text darunter nennt den Zustand. Name des Feldes: „Sicherung, braucht dich, 34 Tage alt“.
- Felder: `tablist` mit Pfeiltasten, ein Tab-Stopp. Mobil normale Links.
- Faltblatt: geordnete Liste, Zeichnungen und Schrauben `aria-hidden`.
- Suche meldet die Trefferzahl per `aria-live`. Nach dem Öffnen eines Themas oder Feldes auf dem Handy geht der Fokus auf den Titel.
- UI-Text min. 12 px (Desktop) bzw. 12,5 px (Mobile). Touch 44 × 44, Tablet 52.
- **Bewegung:** Lampen blinken nie. Wechsel 180 ms Überblenden, bei `prefers-reduced-motion` und `lite` ohne.

**Checkliste:**
- [ ] **Referenzen:** Desktop neben `81`, Mobile neben `82`, Tablet neben `83`, Zustände neben `84`.
- [ ] Alle zehn Themen geöffnet, jeder Knopf führt zur richtigen Seite und zum richtigen Feld. Alte Anker funktionieren.
- [ ] Suche: „handy“, „übersicht“, „uebersicht“, „drucker“. Elternteil und Kind finden keine Admin-Themen.
- [ ] Jede Lampe in jedem Zustand aus Abschnitt 7, Grenzen bei 60 Minuten und 30 Tagen je knapp davor und danach. Zeitzone geprüft.
- [ ] Ein Kalender, der lange nicht abgeglichen wurde, aber keinen Fehler hat, bleibt grün.
- [ ] Ein Endpunkt fällt aus: die übrigen sechs Felder gehen.
- [ ] Google: alle sechs Schritte, Rückkehr mit `connected` und `error`, Trennen mit Rückfrage.
- [ ] iCal: anlegen, bearbeiten ohne neue Adresse, Fehler, entfernen. Ferien: ändern, letzter Schalter.
- [ ] Wand: 0, 1 und 8 Fotos, Löschen mit Rückgängig, Gruß mit 80 Zeichen, Ort unbekannt.
- [ ] Sicherung: anlegen, laden, zurückholen. Archiv laden und einspielen. **Nur in einer Testumgebung, nie mit echten Familiendaten.** Falsches Wort sperrt den Knopf.
- [ ] Ohne Admin-Rechte: keine Anfrage an `/admin/…`, auch nicht kurz nach einem Profilwechsel.
- [ ] Keine geheime Adresse sichtbar, auch nicht in der Konsole.
- [ ] Keine Funktion von heute verloren (Geräte und Hell/Dunkel erst nach Spec 18 entfernt).
- [ ] Abend und Nacht laut Abschnitt 5; `contrast-check` und `no-raw-colors.mjs` grün; alle Dateien < 200 Zeilen.
- [ ] Keine Änderung unter `api/`, keine neuen Dependencies. `npm run build` grün.

## 13. Entscheidungen

| # | Frage | Entscheidung | Stand |
|---|---|---|---|
| E1 | **Bild der Hilfe.** | Faltblatt mit genau drei Schritten und Zeichnung je Thema. | freigegeben |
| E2 | **Bild der Administration.** | Schaltkasten mit sieben Lampen, darunter nur das gewählte Feld. | freigegeben |
| E3 | **Wann wird es gelb?** | Sicherung älter als 30 Tage oder keine, Wecker über eine Stunde still, ein Kalender antwortet nicht. | freigegeben |
| E4 | **Neue Themen.** | „Vertippt? Zurückholen“ und „Wer darf was?“ | freigegeben |
| E5 | **Geräte.** | Nicht mehr in der Administration. | freigegeben |
| E6 | **Adressen.** | Thema im Anker, Feld als `?feld=` in der URL. | Vorschlag |
| E7 | **Ferien in einem Blatt.** | Statt drei Schritten, mit Vorschau. | Vorschlag |
| E8 | **Geheime Adresse verdeckt.** | Nur kopieren, nicht anzeigen. | Vorschlag |
| E9 | **Wandfotos löschen.** | Mit 5 s Rückgängig statt Rückfrage. | Vorschlag |
| E10 | **Startfeld.** | Das erste gelbe Feld ist offen. | Vorschlag |
| E11 | **Anmeldung bei Google offen.** | Ebenfalls gelb. | Vorschlag |
| E12 | **Hilfe im Feld.** | Fragezeichen neben dem Titel. | Vorschlag |
| E13 | **Abschnitt „Neues Design“.** | Kein eigenes Thema (Abweichung von `06` Phase 7). Die Hilfe beschreibt ohnehin nur das neue Design. | Vorschlag |
