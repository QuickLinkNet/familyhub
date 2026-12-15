# 19 · Listen „Das Heft“

Vom Product Owner am 15.12.2026 freigegeben (Bilder 76–79 und E1–E5 in Abschnitt 12). E6–E12 sind Detail-Vorschläge von Claude und gelten, solange der Product Owner nicht widerspricht.

**Verbindliche Bilder:**
- `reference/76-listen-desktop-1920x1080.webp`: oben hell als Jonas (Admin), unten Abend als Paul (Kind)
- `reference/77-listen-mobile-390x844.webp`: hell, gescrollt, Abend (je 390 × 844 bei 2×)
- `reference/78-listen-tablet-800x1280.webp`: hell und Abend
- `reference/79-listen-zustaende.webp`: Formulare, Menü, Löschen, Filter, Rückgängig, alles geschafft, leer, Laden, Fehler
- `reference/80-listen-masse.webp`: **Maßreferenz**

**Mockup-Quellen:** `mockups-source/listen.html`, `listen-tablet.html`, `listen-mobile.html`, `listen-masse.html`. Gemeinsam: `listen.css`, `listen.js`.
Parameter: `?theme=dark`, `&as=paul`. Zustände `&state=add|filter|menu|neu|punkt|weg|toast|fertig|empty`, nur Mobile zusätzlich `load|error`. Tablet nur Grundzustand.

Werte daraus ablesen, den Code nicht kopieren.
**Route:** `/lists` · `src/features/lists/`. Der Einkauf (`/shopping`) ist eine eigene Seite und bleibt, wie Spec 11 ihn beschreibt.

## 0. Was bleibt, und was zuerst behoben wird

**Zuerst, eigener Commit (einzige Änderung am Server):** Das Frontend bietet die 8 Atelier-Farben an (`listColors = memberColors`), `api/services/FamilyListService.php` erlaubt in `COLORS` aber nur die 8 alten. Anlegen und Umfärben wird deshalb mit 422 abgelehnt.
- `COLORS` um die 8 Werte aus `memberColors` ergänzen. Die alten bleiben gültig, keine Datenumstellung.
- `api/tests/family_list_smoke.php` ergänzen: jede neue Farbe wird angenommen, eine alte ebenso, eine unbekannte weiter mit 422 abgelehnt.

**Bleibt unverändert:**
- **Endpunkte und Datenbank:** `/lists` (GET, POST), `/lists/{id}` (PUT, DELETE), `/lists/{id}/items` (POST), `/lists/{id}/clear-completed` (POST), `/list-items/{id}` (PUT, DELETE), `/list-items/{id}/toggle` (POST). Jede Änderung liefert alle Listen zurück.
- **Liste:** Name 2–70, Beschreibung ≤ 240, Symbol 📋 🧳 🏠 🎉 💡 🎁 🛠️ 🌱, Farbe, Sichtbarkeit `FAMILY`, `ADULTS`, `PRIVATE`.
- **Punkt:** Titel 1–120, Notiz ≤ 300, Person optional und nur aktive Mitglieder. Ohne Person heißt er „Gemeinsam“.
- **Reihenfolge wie die API:** Listen zuletzt geändert zuerst, Punkte offen vor erledigt. Das Frontend sortiert offene Punkte nicht um.
- **Erledigte Punkte** lassen sich nicht bearbeiten (409). Erst wieder öffnen.

## 1. Ziel und Nutzungsszenario

Listen sind für alles, was kein Einkauf und keine Aufgabe mit Termin ist: packen, planen, sammeln.

- **Packen:** Die Familie öffnet „Skiurlaub packen“, jeder sieht, was er übernimmt, und hakt ab.
- **Wieder benutzen:** Im nächsten Jahr beginnt dieselbe Packliste von vorn.
- **Überraschen:** Eltern sammeln Geschenkideen, die Kinder nicht sehen.
- **Nur für mich:** Wunschzettel, Bücherliste.

## 2. Informationsarchitektur

```
/lists
├─ Kopf: „6 Listen · 21 offen“ · „Damit nichts untergeht.“ · [Neue Liste]
├─ Regal: ein Umschlag je Liste (Symbol, Name, wer sieht es, offene Punkte) · [Neue Liste]
├─ Aufgeschlagen
│  ├─ Symbol, Name, Beschreibung · [⋯] (nur wer verwalten darf)
│  ├─ Schreibzeile „Was kommt noch drauf?“ · Person · [Hinzufügen]
│  ├─ Offene Punkte
│  ├─ Fortschritt · Wer macht was? (Filter)
│  └─ Abgehakt · [Wegräumen] · Sichtbarkeit
└─ Überlagerungen: Neue Liste / bearbeiten, Punkt bearbeiten, Liste löschen, Toast
```

- In der Oberfläche heißt es immer **„Liste“**. „Heft“ ist nur die Gestaltung und der Name dieser Spec.
- Die offene Liste steht in der URL (`?liste=<id>`). Ohne Parameter die erste. Unbekannte oder nicht mehr sichtbare IDs fallen still auf die erste zurück.
- **Das Regal springt nicht:** Nach jeder Änderung liefert die API die geänderte Liste zuerst. Solange die Seite offen ist, behält das Regal seine Reihenfolge. Neue Listen kommen nach vorn. Die neue Reihenfolge gilt beim nächsten Öffnen.

## 3. Desktop-Aufbau (≥ 1200)

Referenz `76`, Maße `80`. Sidebar 288 · Abstand 28 · Inhalt 1548.

- **Kopf** 92, Titel 46, rechts „Neue Liste“.
- **Regal** 316 breit (Glas): Umschläge 92 hoch, Abstand 14. Der gewählte steht 24 nach rechts heraus. Darunter gestrichelt „Neue Liste“ 64. Viele Listen: Das Regal scrollt innen, der gewählte Umschlag bleibt sichtbar.
- **Aufgeschlagenes Heft** daneben: Rand 10 in der Listenfarbe, Radius 26, zwei Seiten 1,16 : 1, Ringbindung in der Mitte.
- **Linke Seite:** Symbol 62, Name 40, Beschreibung, Menü 44, Schreibzeile 60, Punkte je 60 auf Linien. Leere Linien füllen den Rest.
- **Rechte Seite:** Zahl 62 „von 14 Punkten sind geschafft“, Balken 12, Filter, „Abgehakt“ (neueste oben), unten „Wegräumen“ und Sichtbarkeit.
- Beide Seiten scrollen einzeln unter ihrem Kopf. Nie ein Punkt, der ohne Scrollen abgeschnitten und unerreichbar ist.
- **Bearbeiten:** Stift erscheint bei Hover und Fokus. Ein Klick auf den Text öffnet dasselbe Formular, nur der Kreis hakt ab.

### Umschlag
- Links dunkler Rücken 16, rechts Papierkante, darauf helles Schild mit Symbol 25, Name 15/800 (höchstens 2 Zeilen), zweite Zeile und Zähler 30.
- **Zweite Zeile:** „für alle“, „Erwachsene“ (zwei Personen), „nur für dich“ (Schloss). Ist nichts offen und die Liste nicht leer: „alles erledigt“ bei Familienlisten, Haken statt Zähler bei allen.
- Das Schild bleibt auch abends hell, leicht gedimmt.

## 4. Tablet- und Mobile-Aufbau

**Tablet 600–1199 (Referenz `78`):** Rand 28, Titel 40. Umschläge als Reihe zum Wischen, 244 × 92, der gewählte mit Rahmen. Darunter **ein Block mit Ringen oben**: Name, Schreibzeile 64, Filter (wischbar), offene Punkte je 62, Abgehakt, Wegräumen. Touch-Flächen 52.

**Mobile < 600 (Referenz `77`):**
- Titel 34, „Neue Liste“ als Plus 46 im Kopf. Umschläge 148 × 104 ohne zweite Zeile, die Sichtbarkeit steht unten im Block.
- Block 370 breit, Rand 7. Schreibzeile 54, Punkte mindestens 56, Kreis 27 in Trefferfläche 44.
- **Kreis antippen** hakt ab, **Rest der Zeile** öffnet das Blatt „Punkt bearbeiten“.
- In der Schreibzeile wird „Hinzufügen“ zum Haken-Knopf 44, sobald Text da ist.
- Menü und Formulare sind Bottom-Sheets. Der Toast steht über der Tab-Leiste.
- Das Plus in der Tab-Leiste bleibt der `QuickCreateSheet` aus `02`.

Alles scrollt mit der Seite, der Block hat keinen eigenen Scrollbereich.

## 5. Abend- und Nachtmodus

- **Abend (`semantic.dark`):** Papier dunkelgrün, Linien creme 11 %, Umschläge gedimmt, Rand des Hefts 62 % Listenfarbe. Kreise und Haken im `night`-Wert, Haken darin dunkel.
- **Nacht (`semantic.night`):** **kein Blur**, kein Schatten, Schilder der Umschläge dunkel mit heller Schrift. Kein helles Papier.
- Kontraste ≥ 4,5 : 1 für Text, auch für Durchgestrichenes, ≥ 3 : 1 für Kreis-Ränder.

## 6. Komponentenliste (je < 200 Zeilen, lesbar formatiert)

| Komponente | Ebene | Aufgabe | Ersetzt |
|---|---|---|---|
| `useListsView` | hook | gewählte Liste (URL), feste Reihenfolge, Zähler, Filter | Logik in `FamilyListsPage` |
| `ListShelf`, `ListCover` | organism / molecule | Regal bzw. Reihe, ein Umschlag | `FamilyListSelector` |
| `ListNotebook` | organism | Hülle: zwei Seiten oder Block mit Ringen | Karte in `FamilyListsPage` |
| `ListHeader` | molecule | Symbol, Name, Beschreibung, Menü | – |
| `ListQuickAdd` | molecule | Schreibzeile mit Person | `FamilyListQuickAdd` |
| `ListItemRow` | molecule | offen und abgehakt | `FamilyListItemRow` |
| `ListPeopleFilter` | molecule | Filter mit Anzahl | – |
| `ListProgress` | molecule | Zahl und Balken | – |
| `ListDonePanel` | organism | Abgehakt, Wegräumen, Sichtbarkeit | – |
| `ListForm` | organism | anlegen und bearbeiten, mit Vorschau | `FamilyListDialog` |
| `ListItemForm` | organism | Punkt bearbeiten | `FamilyListItemDialog` |
| `ListDeleteDialog` | molecule | Rückfrage | `window.confirm` |
| `UndoToast`, verzögertes Senden | gemeinsam | wie Spec 11–18 | – |

Die Hooks in `useFamilyLists.ts` bleiben die einzige Datenquelle. Farben nur über `resolveMemberColor` und `memberPalette`, so erscheinen auch alte Listen in Atelier-Tönen.

### Schreibzeile
- Enter fügt hinzu, das Feld ist danach leer und behält den Fokus. So schreibt man mehrere Punkte am Stück.
- **Person:** Vorgabe „Gemeinsam“. Auswahl als Menü mit allen aktiven Mitgliedern. Sie bleibt für den nächsten Punkt stehen und springt beim Listenwechsel zurück. Ist ein Personen-Filter aktiv, ist diese Person vorgewählt.
- „Hinzufügen“ erscheint erst mit Text. Während des Sendens kein doppeltes Absenden. Bei einem Fehler bleibt der Text stehen.

### Filter „Wer macht was?“
- Alle · Gemeinsam · nur Personen mit offenen Punkten, jeweils mit Anzahl. Wirkt auf **offene** Punkte, nicht auf Abgehaktes und nicht auf den Fortschritt.
- Ist die Reihe wischbar, rollt die gewählte Person von selbst ins Bild.
- Hakt man den letzten Punkt einer gefilterten Person ab, springt der Filter auf „Alle“.
- Sind alle offenen Punkte „Gemeinsam“, fehlt der Filter ganz.

### Formular „Liste“ (Dialog 620 / Sheet)
- Links der Umschlag als Vorschau: Name, Symbol und Farbe wirken sofort. Mobil 112 × 150.
- Reihenfolge: Name · Beschreibung · Symbol · Farbe · Wer sieht es?
- **Wer sieht es?** „Alle“, „Erwachsene“ (nur für Erwachsene sichtbar), „Nur ich“. Vorgabe „Alle“. Beim Bearbeiten erscheint „Nur ich“ nur, wenn man die Liste selbst angelegt hat.
- Vorbelegt ist 📋 und die erste Farbe, die noch keine Liste hat.
- Nach dem Anlegen ist die neue Liste offen und die Schreibzeile hat den Fokus.
- Ungespeicherte Eingaben: beim Schließen einmal nachfragen.

### Nochmal benutzen
- Öffnet alle erledigten Punkte wieder. Steht im Zustand „Alles geschafft!“ und im Menü als „Alles wieder öffnen“ (dort nur, wenn es Erledigtes gibt).
- Kein neuer Endpunkt: nacheinander `toggle` für jeden Punkt, der **in diesem Moment** erledigt ist. Vorher die Liste frisch laden, sonst schließt ein `toggle` Punkte, die jemand anderes schon geöffnet hat.
- Verzögert gesendet, siehe Abschnitt 7. Bricht es unterwegs ab: Liste neu laden und „{n} Punkte konnten nicht geöffnet werden.“ + [Nochmal].

## 7. Zustände, Rechte und Interaktionen

| Zustand | So sieht es aus |
|---|---|
| Laden | Kopf sofort (ohne Zahlen), Skelett in Form von Regal und Heft. Kein zentraler Spinner |
| Fehler beim Laden | „Das hat nicht geklappt.“ + „Die Listen konnten nicht geladen werden.“ + [Nochmal versuchen] |
| Keine Liste | „Das Regal ist noch leer.“ + [Erste Liste anlegen], auch für Kinder |
| Liste ohne Punkte | leere Linien, darüber „Noch nichts drauf.“ + „Schreib oben den ersten Punkt.“ Kein Fortschritt, kein Filter, kein „Wegräumen“ |
| Nichts abgehakt | „Hier landet, was geschafft ist.“, „Wegräumen“ fehlt |
| Alles abgehakt | Symbol der Liste groß, „Alles geschafft!“ + [Nochmal benutzen]. Schreibzeile bleibt |
| Abhaken | sofort gesendet. Toast 4 s „Skibrillen abgehakt“ + Rückgängig (= `toggle` erneut) |
| Wieder öffnen | Kreis unter „Abgehakt“ antippen, kein Toast |
| Punkt löschen | sofort ausgeblendet, Toast 5 s + Rückgängig, **gesendet erst danach** |
| Wegräumen | entfernt alles Abgehakte, Toast 5 s „5 Punkte weggeräumt“ + Rückgängig, gesendet erst danach |
| Nochmal benutzen | Punkte sofort offen, Toast 5 s „Die Liste beginnt von vorn“ + Rückgängig, gesendet erst danach |
| Liste löschen | Dialog 500 „Liste löschen?“, **kein** Rückgängig. [Behalten] ist der Hauptknopf und hat den Fokus |
| Liste nicht mehr da | still zur ersten Liste, Toast „Diese Liste gibt es nicht mehr.“ |
| Fehler einer Aktion | Toast im Fehlerstil mit Server-Text, Zustand springt zurück |
| Lange Texte | Punkt und Name brechen um. Notiz höchstens 2 Zeilen, ganz im Formular |

Ein wartender Auftrag wird beim Verlassen der Seite, im Hintergrund, beim Listenwechsel oder vor der nächsten Aktion sofort gesendet. Solange „Wegräumen“ wartet, darf ein Neuladen die Punkte nicht wieder einblenden.

| Aktion | Wer |
|---|---|
| Liste sehen | `FAMILY` alle · `ADULTS` Erwachsene · `PRIVATE` nur wer sie angelegt hat |
| Punkte hinzufügen, ändern, abhaken, löschen, wegräumen, nochmal benutzen | alle, die die Liste sehen, auch Kinder |
| Liste anlegen | alle. Kinder ohne „Erwachsene“ |
| Liste bearbeiten und löschen (⋯) | `canManage` vom Server: wer sie angelegt hat, bei nicht privaten auch Erwachsene. Sonst fehlt der Knopf |

- Nicht erlaubte Aktionen werden ausgeblendet, nicht ausgegraut.
- **Überraschungen schützen:** Erwachsenen- und private Listen tauchen für andere nirgends auf, auch nicht in Zahlen der Kopfzeile. Nach einem Profilwechsel am selben Gerät darf kein alter Stand aufblitzen.
- **Tastatur:** `N` = Neue Liste, `P` = Schreibzeile, Esc schließt, Pfeile wechseln im Regal. Kürzel ruhen, solange ein Textfeld den Fokus hat.

## 8. Responsive Breakpoints

| Breite | Regal | Heft | Formulare | Stift |
|---|---|---|---|---|
| ≥ 1600 | Spalte 316 | zwei Seiten | Dialog 620 / 500 | bei Hover und Fokus |
| 1200–1599 | Spalte 260 | zwei Seiten 1,3 : 1, „Hinzufügen“ als Symbol | Dialog | bei Hover und Fokus |
| 600–1199 | Reihe, Umschlag 244 × 92 | Block (Referenz `78`) | Dialog | Zeile antippen |
| < 600 | Reihe, Umschlag 148 × 104 | Block (Referenz `77`) | Bottom-Sheet | Zeile antippen |

## 9. Design-Tokens

Es kommen **keine neuen Tokens** dazu.

| Zweck | Token |
|---|---|
| Umschlag, Heftrand, Balken | `memberPalette` `avatar`, Rücken per `color-mix` mit `text.primary` in einem Helfer in `src/theme/` |
| Schreibzeile, Symbolfläche, Sichtbarkeit | `soft`, `text`; abends `night` mit 14 % |
| Papier | `surfaceSolid`, Linien `dove` 17 %, abends creme 11 % |
| Auswahl, Fokus | `action.primary`, `focus.ring` |
| Löschen, Fehler | `status.error` |
| Maße | `size.touchTarget` 44, Tablet 52 |

## 10. Accessibility

- **Regal:** `tablist` mit einem Tab-Stopp, Pfeile wechseln. Name „Skiurlaub packen, für alle, 9 offen“.
- **Kreis:** echte Checkbox mit dem Titel des Punkts als Name. Text und Kreis sind getrennte Schaltflächen.
- **Fortschritt:** `progressbar` mit Text „5 von 14 geschafft“.
- **Filter, Symbol, Farbe, Sichtbarkeit:** `radiogroup`, Farben mit Namen, Auswahl zusätzlich als Haken oder Rahmen.
- Nach dem Abhaken oder Löschen geht der Fokus zum nächsten Punkt, sonst zur Schreibzeile. Ergebnis per `aria-live`.
- Ringe, Rücken und Linien sind dekorativ (`aria-hidden`).
- **Größen:** UI-Text min. 12 px (Desktop) bzw. 12,5 px (Mobile). Touch 44 × 44, Farb- und Symbolfelder mobil mindestens 42 breit und 44 hoch.
- **Bewegung:** Haken 180 ms, Seitenwechsel 200 ms Überblenden. Bei `prefers-reduced-motion` und `lite` ohne.

## 11. Abnahme-Checkliste

- [ ] **Farben:** Liste in jeder der 8 Farben anlegen und umfärben. Alte Listen erscheinen richtig und lassen sich speichern. Smoke-Test ergänzt und grün.
- [ ] **Referenzen:** Desktop neben `76`, Mobile neben `77`, Tablet neben `78`, Zustände neben `79`.
- [ ] 0, 1, 6 und 20 Listen. Liste mit 0, 1, 14 und 100 Punkten. Name mit 70, Punkt mit 120 Zeichen.
- [ ] Mehrere Punkte nacheinander mit Enter. Person bleibt stehen. Kein Doppel bei langsamer Verbindung.
- [ ] Abhaken, Rückgängig, wieder öffnen. Wer und wann stimmt.
- [ ] Punkt löschen, Wegräumen, Nochmal benutzen: jeweils mit Rückgängig, beim Verlassen sofort gesendet.
- [ ] Nochmal benutzen, während ein zweites Gerät Punkte öffnet: nichts wird versehentlich abgehakt.
- [ ] Filter mit Anzahl, letzter Punkt einer Person, Liste ganz ohne Personen.
- [ ] Das Regal springt beim Abhaken nicht. „Zurück“ im Browser behält die Liste.
- [ ] **Rechte:** Kind sieht keine Erwachsenen-Liste, kein ⋯ bei fremden Listen, kein „Erwachsene“ im Formular. Eigene private Liste nur für sich.
- [ ] Profilwechsel am selben Gerät zeigt keine fremden Listen, auch nicht kurz.
- [ ] Dialoge, Menü und Blätter sind deckend, Toast ist in Hell, Abend und Nacht lesbar.
- [ ] Laden, Fehler, leer, Liste ohne Punkte geprüft. Tastatur und Screenreader laut Abschnitt 10.
- [ ] Abend und Nacht laut Abschnitt 5; `contrast-check` und `no-raw-colors.mjs` grün; alle Dateien < 200 Zeilen.
- [ ] Keine neuen Dependencies. Am Server nur `COLORS` und der Smoke-Test geändert. `npm run build` grün.

## 12. Entscheidungen

| # | Frage | Entscheidung | Stand |
|---|---|---|---|
| E1 | **Bild der Seite.** | Jede Liste ist ein Heft in ihrer Farbe, das gewählte liegt aufgeschlagen. Tablet und Handy: Block mit Ringen. | freigegeben |
| E2 | **Nach Person filtern.** | „Wer macht was?“ mit Anzahl. | freigegeben |
| E3 | **Nochmal benutzen.** | Öffnet alle Punkte wieder, ohne neuen Endpunkt. | freigegeben |
| E4 | **Rückgängig.** | Beim Abhaken. | freigegeben |
| E5 | **Vorschau.** | Beim Anlegen sieht man den Umschlag sofort. | freigegeben |
| E6 | **Farben am Server.** | Server nimmt zusätzlich die 8 Atelier-Farben an. | Vorschlag |
| E7 | **Punkt löschen, Wegräumen.** | 5 s Rückgängig, gesendet wird erst danach. | Vorschlag |
| E8 | **Ruhiges Regal.** | Reihenfolge ändert sich erst beim nächsten Öffnen. | Vorschlag |
| E9 | **Name.** | In der Oberfläche „Liste“, nicht „Heft“. | Vorschlag |
| E10 | **Person bleibt stehen.** | Für den nächsten Punkt, bis man die Liste wechselt. | Vorschlag |
| E11 | **Wegräumen durch Kinder.** | Erlaubt wie heute, mit Rückgängig. | Vorschlag |
| E12 | **Adresse.** | Die offene Liste steht in der URL. | Vorschlag |
