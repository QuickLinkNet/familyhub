# 17 · Erinnerungen

> Seit 2026-12-30 heißt der Bereich in der App „Fotoalben“ (Wunsch des Product Owners). „Erinnerungen“ steht dort nur noch für die Glocke und für den Inhalt eines Albums.

Vom Product Owner am 15.12.2026 freigegeben, ausdrücklich auch E1–E5 in Abschnitt 12. E6–E11 sind Detail-Vorschläge von Claude und gelten, solange der Product Owner nicht widerspricht.

**Verbindliche Bilder:**
- `reference/64-erinnerungen-desktop-1920x1080.webp`: Alle Alben, oben hell als Jonas (Admin), unten Abend als Paul (Kind)
- `reference/65-erinnerungen-album-desktop-1920x1080.webp`: ein Album hell (Hover auf dem Drachen-Foto), Album Abend, Vollbild
- `reference/66-erinnerungen-mobile-390x844.webp`: Alben hell/Abend, Album hell/Abend, Vollbild Foto/Video (je 390 × 844 bei 2×)
- `reference/67-erinnerungen-tablet-800x1280.webp`: Alben hell/Abend, Album hell/Abend
- `reference/68-erinnerungen-zustaende.webp`: Formulare, Teilen, Hochladen, Löschen, Menü, leer, Rückgängig, Laden, Fehler
- `reference/69-erinnerungen-masse.webp`: **Maßreferenz**

**Mockup-Quellen:** `mockups-source/erinnerungen.html`, `erinnerungen-tablet.html`, `erinnerungen-mobile.html`, `erinnerungen-masse.html`. Gemeinsam: `erinnerungen.css`, `erinnerungen.js`.
Parameter: `?seite=alben|album`, `&theme=dark`, `&as=paul`. Zustände `&state=`: Alben `form|alle|empty`, Album `bild|video|teilen|laden|loeschen|weg|leer`, nur Mobile zusätzlich `load|error|menu`. Tablet nur Grundzustand.

Werte daraus ablesen, den Code nicht kopieren. **`mockups-source/bilder/` sind gezeichnete Beispielfotos. Sie kommen nicht in die App.**
**Routen:** `/memories` und `/memories/:eventId` · `src/features/memories/`. Die öffentlichen Seiten `/share/:token` und `/album-share/:token` gehören zur Karte „Setup, Join, Share, 404“ und bleiben hier unverändert.

**Nachtrag 26.12.2026:** Die Verwaltung der Links steht jetzt auf einer eigenen Seite, siehe `specs/27-geteilte-links.md`. Sie geht den Angaben zu Links in diesem Dokument vor.

## 0. Was bleibt (nicht anfassen)

- **Daten und API:** `memoryApi.ts`, `types/memory.ts`, Datenbank, PHP-Services und Endpunkte bleiben unverändert. Einzige Ausnahme im Frontend: `expiresIn` wird beim Ändern eines Familienlinks optional (Abschnitt 6). Die Technik sagt „Event“, die Oberfläche sagt überall **„Album“**.
- **Alben:** Reihenfolge vom Server: `eventDate` absteigend. Titel 2–80, Beschreibung ≤ 500, Datum Pflicht.
- **Medien:** Reihenfolge vom Server: zuletzt hochgeladen zuerst. JPG, PNG, WebP, GIF bis 25 MB; MP4, MOV, WebM bis 256 MB. Originale bleiben unverändert. Titelbild kann nur ein Foto sein.
- **Löschen ist endgültig:** Ein Album löscht alle Dateien darin.
- **Link für ein Album** (`MemoryShare`): `1d`, `7d`, `30d`, `never`, PIN 4–8 Ziffern. Die Adresse liefert der Server **nur einmal** beim Erstellen. Danach nur beenden.
- **Familienlink** (`MemoryAlbumShare`): wie oben, dazu `ALL` (auch neue Alben) oder `SELECTED` (1–100). Lässt sich ändern und erneut kopieren; bei sehr alten Links ist `url` leer.
- **Rechte (Server prüft):** Ansehen und hochladen: alle. Anlegen, ändern, löschen, Titelbild und Teilen nur `ADMIN` und `PARENT`.
- **Andere Stellen:** `MemoriesCard` auf der Übersicht (`specs/02 §6`) bleibt. Alle Fehlertexte des Servers bleiben.

## 1. Ziel und Nutzungsszenario

Die Seite soll sich anfühlen wie das Fotoalbum im Wohnzimmer: **stöbern, erinnern, weiterblättern**.

- **Alle:** ein Album aufschlagen, Fotos groß ansehen, eigene dazulegen.
- **Eltern:** Alben anlegen, ein Titelbild wählen, einen Link für Oma und Opa verschicken.

## 2. Informationsarchitektur

```
/memories
├─ Kopf: „Familienalbum · 14 Alben · 291 Erinnerungen“ · „Wisst ihr noch?“
│        [Alle | 2026 | 2025 | 2024] · [Neues Album] (Erwachsene)
├─ Rückblick · rechts „Für Oma, Opa und Freunde“ (Erwachsene)
└─ Je Jahr: Zahl, „5 Alben“, Alben als Fotostapel

/memories/:eventId
├─ Banner: [Alle Alben] · [Teilen] [⋯] (Erwachsene) · Datum, Titel, Beschreibung, Titelbild als Abzug
├─ [Alle 48 | Fotos 45 | Videos 3] · [Fotos hinzufügen]
└─ Raster → Vollbild
```

- **Rückblick:** die Regel aus `specs/02 §6`: ein Album mit gleichem Tag ± 3 Tage in einem früheren Jahr, sonst das neueste Album. Text „Vor einem Jahr“, „Vor 2 Jahren“ usw., beim neuesten „Zuletzt erlebt“. Gibt es mehrere, gewinnt das jüngste mit Titelbild. Dieselbe Funktion für Karte und Seite nutzen.
- **Jahresfilter** nur ab zwei Jahren, mit den drei neuesten; weitere unter „Älter“. Er steht in der URL (`?jahr=2025`). Auf Tablet und Mobile entfällt er, dort scrollt man.

## 3. Desktop-Aufbau (≥ 1200)

Referenz `64`, `65`, Maße `69`. Sidebar 288 · Abstand 28 · Inhalt 1548.

### Alle Alben
- **Kopf** 92, Titel 46. Darunter Abstand 24.
- **Rückblick** 1124 × 330, Radius 34: unscharfer Hintergrund aus dem Titelbild, Titel 50, darunter die Beschreibung (höchstens 2 Zeilen) und „12 Erinnerungen ›“ 44. Rechts der Abzug 361 × 278. Für Kinder volle Breite.
- **Teilen-Karte** 400: höchstens 2 aktive Familienlinks, danach „Alle n Links ansehen“. Unten „Familienlink erstellen“ 48. Antippen einer Zeile öffnet „Freigabe ändern“.
- **Alben:** 5 Spalten, Abstand 30, Stapel 286 × 261.

### Ein Album
- **Kein Seitenkopf**, der Banner ist der Kopf: 1548 × 372, Titel 60 als `h1`, Abzug 413 × 318.
- **Leiste** 50, dann Raster mit 6 Spalten, Kacheln quadratisch 248, Abstand 12, Radius 14.

## 4. Tablet- und Mobile-Aufbau

**Tablet 600–1199 (Referenz `67`):** Rand 28, Titel 40. Rückblick 290 hoch, Alben in 3 Spalten. Banner 340, Titel 50, Raster 4 Spalten (179). Teilen ist ein Knopf 52 neben „Neues Album“ und öffnet das Blatt mit Links und Formular.

**Mobile < 600 (Referenz `66`):**
- **Alben:** Titel 34, Teilen und Neu als Knöpfe 46. Rückblick 354 × 168 mit Abzug 172 × 132, ohne Beschreibung. Alben in 2 Spalten (168).
- **Album:** Titelbild randlos 390 × 292 hinter der Statusleiste, Titel 36 und Text stehen **darunter** auf dem Hintergrund. Raster 3 Spalten (119), Abstand 6. Die erste Kachel ist immer „Hinzufügen“. Das globale Plus bleibt, wie es ist.
- **Kein Hover:** Titelbild und Löschen laufen über das Vollbild, alles zum Album über `⋯`.

## 5. Abend- und Nachtmodus

- **Abend (`semantic.dark`):** Fotopapier in gedämpftem Creme (nicht weiß, nicht dunkel), Schrift darauf bleibt dunkel. Fotos mit `brightness(.88)`, im Vollbild ohne Filter.
- **Nacht (`semantic.night`):** **kein Blur**, kein Schatten, Rückblick und Banner einfarbig.
- **Vollbild** ist immer dunkel, auch am Tag.
- Kontraste ≥ 4,5 : 1 für Text. Der Verlauf unter Titeln muss auch auf einem **fast weißen Foto** reichen (Prüfbild anlegen).

## 6. Komponentenliste (je < 200 Zeilen, lesbar formatiert)

| Komponente | Ebene | Aufgabe | Ersetzt |
|---|---|---|---|
| `useMemoriesView` | hook | Jahre, Filter (URL), Rückblick, Summen | Logik in `MemoriesPage` |
| `PhotoPrint` | atom | weißer Abzug, leicht gedreht, mit Platzhalter ohne Bild | – |
| `AlbumStack` | molecule | Stapel, Titel, Datum, Anzahl; ganzer Link | `MemoryEventCard` |
| `YearSection` | organism | Jahr, Anzahl, Alben | – |
| `LookbackBanner` | organism | Rückblick | – |
| `FamilyLinksCard` | organism | aktive Familienlinks | – |
| `AlbumBanner` | organism | Kopf des Albums mit Aktionen | Kopf in `MemoryEventDetail` |
| `MediaGrid`, `MediaTile` | organism / molecule | Raster, Stern, Play, Aktionen | `MemoryMediaTile` |
| `MediaFilter` | molecule | Alle, Fotos, Videos | `MemoryMediaFilters` |
| `useMediaUpload`, `UploadTray` | hook / organism | Warteschlange, Prüfung vorab, Fortschritt | Upload in `MemoryEventDetail` |
| `MediaViewer` | organism | Vollbild | `MemoryLightbox` |
| `AlbumForm`, `DeleteAlbumDialog`, `AlbumMenu` | organism | Inhalt; Hüllen Dialog und Sheet | `MemoryEventDialog`, `window.confirm` |
| `AlbumLinkPanel`, `FamilyLinkPanel`, `LinkRow` | organism / molecule | Teilen | `MemoryShareDialog`, `MemoryAlbumShareDialog` |
| `UndoToast`, verzögertes Senden | gemeinsam | wie Spec 12–16 | `window.confirm` |

**Achtung:** `MemoryLightbox` und `MemoryMediaTile` nutzen auch die öffentlichen Freigabe-Seiten (Eigenschaft `mediaUrl`). Vor dem Ersetzen prüfen. Diese Seiten müssen weiter funktionieren und dürfen nie Verwaltungs-Knöpfe zeigen.

### Fotostapel (`AlbumStack`)

- Papier 11 Rand, Foto 4 : 3, darunter der Titel in Caveat 27 (Tablet 24, Mobile 19,5), **eine Zeile**, sonst „…“.
- Drehung fest nach Position im Wechsel: −2,2 · 1,6 · −1,1 · 2,1 · −1,7 · 1,3 Grad. Nie zufällig, sonst springt es beim Laden.
- Ab 2 Erinnerungen liegen zwei leere Blätter dahinter. **Leeres Album:** nur ein Blatt mit Platzhalter, Text „noch leer“. Album mit Inhalt, aber ohne Titelbild: Platzhalter mit Stapel.
- Darunter Datum ohne Jahr (das steht darüber) und Anzahl.

### Titelbild ganz zeigen

Rückblick und Banner dürfen Gesichter nicht abschneiden. Darum liegt auf Desktop und Tablet **hinten** das Titelbild unscharf (34 px, 1,25-fach vergrößert) und **vorne** der Abzug. Der Text steht links und überlappt den Abzug nie. Hochformate zeigt der Abzug mittig beschnitten auf 4 : 3. Ohne Titelbild: Verlauf in `sage` und Platzhalter-Abzug. In der Stufe `lite` entfällt die Unschärfe, dann derselbe `sage`-Verlauf.

### Hochladen

- Dateiauswahl mit `multiple` und `accept` genau nach den Server-Formaten. **`capture` entfernen**, damit das Handy Kamera **und** Galerie anbietet.
- Desktop: Dateien auch in die Seite ziehen.
- **Vorab prüfen:** Format und Größe. Zu große oder falsche Dateien werden nicht gesendet, sondern stehen mit Grund in der Liste.
- Nacheinander senden wie heute. Ablage unten rechts (Desktop 400 breit), Mobile über der Leiste: „1 von 4 hochgeladen“, je Datei „fertig“, „lädt …“, „wartet“ oder der Grund. **Keine Prozentzahl je Datei**, die API-Funktion meldet keine.
- X bricht noch wartende Dateien ab. Fertig ohne Fehler: schließt nach 3 s. Mit Fehlern: bleibt offen, mit „Nochmal versuchen“.
- Verlässt man die Seite während des Hochladens, warnt der Browser (`beforeunload`).

### Vollbild

- Kopf: Albumtitel, „3 von 48 · Dateiname“, Titelbild (nur Fotos), Löschen, Schließen. Kinder sehen nur Schließen.
- Pfeile 60 am Rand, Mobile wischen. Streifen unten 76 (Mobile 58), das aktuelle Bild mit Rand, immer in Sicht.
- Es blättert durch den **aktuellen Filter** und läuft am Ende von vorn weiter (wie heute).
- Videos starten nicht von selbst, Standard-Steuerung des Browsers. Beim Weiterblättern stoppen.

### Formular und Teilen (Dialog 640 / Sheet)

- **Album:** Titel (/80) · „Wann war das?“ (vorbelegt heute, **lokales** Datum statt UTC) · „Ein Satz dazu“ (/500). Nach dem Anlegen springt die Seite in das neue Album.
- **Album teilen:** Dauer 1 Tag · 7 Tage · 30 Tage · Unbegrenzt (vorbelegt 7 Tage) · PIN optional. Danach klappt das Formular zu und der fertige Link steht mit „Kopieren“ da, Hinweis „Danach zeigen wir ihn nicht mehr an.“ Darunter alle Links des Albums, aktive zuerst.
- **Familienlink:** „Alle, auch neue“ oder „Ausgewählte“ mit Albumkacheln (4 je Reihe, Mobile 3, scrollt in der Fläche) · Dauer (vorbelegt **30 Tage**) · PIN. Knopf zählt mit: „Link für 3 Alben erstellen“. Ohne Auswahl gesperrt.
- **Freigabe ändern:** dasselbe Formular, vorbelegt. Zusätzlich „PIN entfernen“, wenn es eine gibt. Beim Öffnen steht die bisherige Dauer als Text da („gilt bis 8. Januar“); erst eine neue Wahl ändert sie. Ohne neue Wahl `expiresIn` beim Senden **weglassen**, dann behält der Server das alte Datum. Den Typ im Frontend dafür optional machen, der Server kann es schon.
- **Kopieren** ohne gespeicherte Adresse: Knopf fehlt, Text „Adresse nicht mehr abrufbar“.

## 7. Zustände, Rechte und Interaktionen

| Zustand | So sieht es aus |
|---|---|
| Laden | Kopf sofort (ohne Zahlen), Skelett in Form von Rückblick und Stapeln bzw. Banner und Raster. Kein zentraler Spinner |
| Fehler beim Laden | „Das hat nicht geklappt.“ + heutiger erster Satz der Seite + [Nochmal versuchen]. Im Album zusätzlich „Alle Alben“ |
| Keine Alben | „Hier beginnt euer Album“. Erwachsene + [Erstes Album anlegen]; Kind „Sobald deine Eltern ein Album anlegen, kannst du Fotos dazulegen.“ Rückblick, Filter und Teilen entfallen |
| Album leer | „Noch keine Fotos“ + [Fotos hinzufügen] für alle. Filter entfällt |
| Filter leer | „Hier gibt es noch keine Videos.“ bzw. „Fotos“, Filter bleibt |
| Foto oder Video löschen | Sofort ausgeblendet, Zahlen sinken, Toast 5 s „Foto gelöscht“ / „Video gelöscht“ + Rückgängig. DELETE erst danach. Im Vollbild rückt das nächste Bild nach |
| Titelbild löschen | Wie oben, der Banner zeigt sofort den Platzhalter |
| Album löschen | Dialog 460: „Album wirklich löschen?“ mit Name und Anzahl. [Behalten] hat den Fokus. **Kein** Rückgängig. Danach zurück zu allen Alben |
| Link beenden | X wandelt die Zeile um: „Link beenden? Gilt dann sofort nicht mehr.“ [Behalten] [Beenden]. Sofort gesendet, **nicht** verzögert |
| Link abgelaufen oder beendet | blass, „Abgelaufen am …“ bzw. „Beendet am …“, ohne Knöpfe |
| Kopiert | Knopf zeigt 1,8 s „Kopiert“ |
| Bilddatei fehlt | Platzhalter wie ohne Titelbild, kein kaputtes Bildsymbol |
| Fehler einer Aktion | Toast im Fehlerstil mit Server-Text, Zustand springt zurück |

Beim Verlassen der Seite, im Hintergrund oder bei einer anderen Aktion wird ein wartendes Löschen sofort gesendet.

| Aktion | Admin | Elternteil | Kind |
|---|---|---|---|
| Alben und Fotos ansehen | ja | ja | ja |
| Fotos und Videos hinzufügen | ja | ja | ja |
| Album anlegen, ändern, löschen | ja | ja | nein, Knöpfe fehlen |
| Titelbild, Foto löschen | ja | ja | nein, Knöpfe fehlen |
| Teilen, Links sehen | ja | ja | nein, Karte und Knöpfe fehlen; die Freigaben werden gar nicht erst geladen |

- **Kachel:** Aktionen 44 bei Hover und Tastaturfokus. Das Titelbild trägt immer die Marke „Titelbild“, erneutes Antippen des Sterns nimmt sie weg.
- **Tastatur:** `N` = Neues Album bzw. Fotos hinzufügen, Pfeile blättern im Vollbild, Esc schließt.
- **Zurück:** „Alle Alben“ und der Browser-Zurück-Knopf stellen Filter und Scrollposition wieder her.

## 8. Responsive Breakpoints

| Breite | Alben | Album | Formular |
|---|---|---|---|
| ≥ 1600 | Rückblick + 400, 5 Spalten | Banner 372, 6 Spalten | Dialog 640 |
| 1200–1599 | Rückblick + 340, 4 Spalten | Banner 340, 5 Spalten | Dialog 640 |
| 600–1199 | Rückblick, 3 Spalten (Referenz `67`) | Banner 340, 4 Spalten | Dialog 640 |
| < 600 | 2 Spalten (Referenz `66`) | Titelbild randlos, 3 Spalten | Bottom-Sheet |

## 9. Design-Tokens

Es kommen **keine neuen Tokens** dazu.

| Zweck | Token |
|---|---|
| Fotopapier | `background.surfaceSolid`; abends per `color-mix` aus `accent.butter` und Weiß in einem Helfer in `src/theme/` |
| Schrift auf Papier | `text.primary` des hellen Modus, in beiden Modi |
| Vollbild | `night`-Flächen, Text hell |
| Verlauf über Fotos | `night`-Fläche mit Deckkraft |
| Titelbild-Marke | `chip.starBg`, `chip.starText` |
| Auswahl, Haken | `action.primary`, `status.success` |
| Löschen, Beenden | `status.error` |
| Fokus | `focus.ring` 2 px, Abstand 3 |
| Maße | Papier Radius 5, Kachel 14, `size.touchTarget` 44 |

## 10. Accessibility

- **Album:** ein Link, Name „Sommer an der Ostsee, 2. August 2026, 48 Erinnerungen“. Stapel und Titelbild dekorativ (`alt=""`).
- **Kachel:** echter Button „Foto 3 von 48 öffnen“. Dateinamen sind kein guter Bildtext. Stern und Löschen sind **eigene** Buttons neben, nicht in der Kachel (heute verschachtelt).
- **Vollbild:** Dialog mit Fokusfalle, der Fokus kehrt zur Kachel zurück. „3 von 48“ als `aria-live="polite"`.
- **Albumauswahl:** Checkboxen. Dauer und Umfang: `radiogroup`.
- **Upload und Toast:** `role="status"`, Fehler `role="alert"`. Die Toast-Zeit hält bei Fokus und Hover an.
- **Größen:** UI-Text min. 12 px (Desktop) bzw. 12,5 px (Mobile). Touch 44 × 44.
- **Bewegung:** Stapel fächert bei Hover 200 ms minimal auf. Bei `prefers-reduced-motion` entfällt das, Vollbild ohne Schieben.

## 11. Abnahme-Checkliste

- [ ] **Referenzen:** Desktop neben `64` und `65`, Mobile neben `66`, Tablet neben `67`, Zustände neben `68`.
- [ ] **Testfotos:** nur eigene Demo-Bilder, **keine echten Familienfotos** in Screenshots, Repo oder Trello.
- [ ] Hochformat, Querformat, Panorama und fast weißes Foto als Titelbild: nichts Wichtiges abgeschnitten, Text lesbar.
- [ ] Rückblick: genau ein Jahr, ± 3 Tage, zwei Jahre, kein Treffer, Jahreswechsel.
- [ ] Jahresfilter und Scrollposition überleben Album öffnen und zurück.
- [ ] Hochladen: mehrere Dateien, zu groß, falsches Format, Abbruch, Verbindung weg; am Handy Kamera **und** Galerie.
- [ ] Foto löschen mit Rückgängig, beim Verlassen sofort gesendet; Album löschen nur nach Rückfrage.
- [ ] Links: erstellen, kopieren, ändern ohne ungewollt neue Dauer, PIN entfernen, beenden; danach ist der Link wirklich zu.
- [ ] **Rechte:** Kind lädt hoch, sieht aber kein Anlegen, Löschen, Titelbild, Teilen.
- [ ] Öffentliche Seiten `/share` und `/album-share` funktionieren unverändert.
- [ ] Laden, Fehler, leer (Erwachsene und Kind), Album ohne Titelbild, 1 und 100 Alben, 300 Fotos geprüft. Bilder `loading="lazy"`, `decoding="async"`, feste Seitenverhältnisse.
- [ ] Tastatur und Screenreader laut Abschnitt 10, sichtbarer Fokus überall.
- [ ] Abend und Nacht laut Abschnitt 5; `contrast-check` grün.
- [ ] Farben nur über Tokens; `no-raw-colors.mjs` grün; alle Dateien < 200 Zeilen.
- [ ] Keine neuen Dependencies, keine Änderung an API, PHP oder Datenbank.
- [ ] `npm run build` grün.

## 12. Entscheidungen

| # | Frage | Entscheidung | Stand |
|---|---|---|---|
| E1 | **Bild der Seite.** | Alben sind Stapel aus Fotoabzügen, nach Jahren sortiert, oben ein Rückblick. | freigegeben |
| E2 | **Foto löschen.** | 5 s Rückgängig, gesendet wird erst danach. | freigegeben |
| E3 | **Album löschen.** | Rückfrage mit Name und Anzahl, weil alles darin endgültig weg ist. | freigegeben |
| E4 | **Link beenden.** | Kurze Rückfrage in der Zeile, gilt dann sofort. | freigegeben |
| E5 | **Fotos am Handy.** | Kamera oder Galerie wählbar (`capture` entfällt). | freigegeben |
| E6 | **Titelbild im Banner.** | Nie breit beschnitten: unscharfer Hintergrund und ganzer Abzug; Mobile mit Titel unter dem Foto. | Vorschlag |
| E7 | **Wort „Event“.** | Heißt in der Oberfläche „Album“. | Vorschlag |
| E8 | **Familienlink.** | Vorbelegt 30 Tage statt heute „Unbegrenzt“. Unbegrenzt bleibt wählbar. | Vorschlag |
| E9 | **Fortschritt beim Hochladen.** | Zähler je Datei, keine Prozente. | Vorschlag |
| E10 | **Nach dem Anlegen.** | Direkt in das neue Album springen. Der Server antwortet mit der ganzen Liste: neu ist das Album, dessen `id` vorher nicht da war. | Vorschlag |
| E11 | **Vorschaubilder.** | Der Server liefert nur Originale. Kleine Vorschaubilder sind ein **eigenes Ticket** mit Serverarbeit. Diese Seite wird ohne sie gebaut, die Bildadresse kommt aus einer einzigen Funktion (`memoryMediaUrl`), damit sie später leicht umzustellen ist. | Vorschlag |
