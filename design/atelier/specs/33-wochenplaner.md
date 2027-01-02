**Status: freigegeben und umgesetzt am 02.01.2027** (Schritte 1 bis 3). Die Kinderansicht wartet auf eine Ansage des Product Owners.

# 33 · Wochenplaner: „Unsere Woche“

Vorbild ist der magnetische Wochenplaner mit Bildern, den viele Familien am Kühlschrank haben. Wir übernehmen die Idee, nicht die Vorlage: Texte und Bilder (Emoji) sind eigene. Die Tafel (Spec 23) zeigt, **was Kinder erledigen**. Der Wochenplaner zeigt, **was passiert und wer wo ist**.

**Bilder:** `reference/130` PC · `131` Handy · `132` Wand · `133` Abend
**Mockup-Quellen:** `mockups-source/wochenplaner.html` (`?ansicht=desktop|wand|handy`, `?state=ziehen`, `?theme=dark`), dazu `wochenplaner.css`, `wochenplaner-handy.css`, `wochenplaner.js`, `wochenplaner-handy.js`, `wochenplaner-daten.js` (Katalog). Werte ablesen, Code nicht kopieren.

## 1. Grundsatz: ein Magnet ist ein echter Termin

- Es gibt **keine zweite Wochenplanung**. Ein Magnet steht sofort auch im Kalender, auf der Übersicht und am Wandbildschirm, samt Erinnerung.
- Umgekehrt hängt alles, was schon im Kalender steht, als Magnet im Planer. Hat ein Termin noch kein Bild (getippt, Google, Abo), wird es aus dem Titel erraten („Zahnarzt Paul“ → 🦷), sonst 📌. Geratene Bilder werden nicht gespeichert.

## 2. Was vom echten Planer kommt

| Echte Magnete | FamilyHub | Von Hand? |
|---|---|---|
| Termine, Sport, Freizeit, Familie, Feste, Besondere Tage | Magnet aus dem Kasten, wird Termin | ja |
| Haushalt helfen, Aufräumen, Müll, Einkaufen, Gassi | Magnet aus dem Kasten, wird **Aufgabe** mit Fälligkeit | ja |
| Papa auf Arbeit, Mama auf Arbeit, Kindergarten, Mittagsschlaf, Urlaub | Zeile je Person in „Wer ist wo?“ | einmal, dann jede Woche |
| Schule | „Wer ist wo?“ aus dem Stundenplan, mit Schulschluss | nein |
| Ferien, Feiertage, Geburtstage | Band unter dem Tag, aus Ferienkalender und Familienprofilen | nein |
| Wetter (Sonne, Wolken, Regen, Schnee) | im Tageskopf, 7 Tage Vorhersage | nein |
| Hausaufgaben | offene Einträge aus Schule als Magnet am Fälligkeitstag | nein |
| Leere Magnete | „Eigenen Magneten machen“: Text, Bild, Farbe. Bleibt im Kasten | ja |

Katalog: 119 Magnete in 8 Gruppen. Farben: Termine `sage`, Sport `lagoon`, Freizeit `moss`, Familie `plum`, Aufgaben `clay`, Feste `butter`, Besondere Tage `rose`, Wer ist wo? `navy`. **`lagoon` und `moss` sind neue Tokens** in `src/theme/cardAccents.ts` (Werte in `wochenplaner.css`, Kontrast ≥ 4,5 : 1 hell und Abend).

## 3. Wo er wohnt

Zweite Seite der Tafel: oben der Umschalter **Aufgaben · Woche** (`/board?seite=woche`). Kein neuer Menüpunkt, die Handy-Leiste bleibt. Die zuletzt offene Seite merkt sich das Gerät. Der Kopf ist `PageHeading` wie überall.

## 4. Aufbau

- **PC (ab `xl`):** 7 Spalten. Oben Tag und Wetter, darunter Bänder, dann „Wer ist wo?“, dann Vormittag, Nachmittag, Abend. Rechts der Magnetkasten.
- **Tablet:** dasselbe Raster, der Kasten kommt als Schublade. Hochkant scrollt nur das Raster waagerecht, heute steht vorn.
- **Wand:** ohne Kasten, nur ansehen.
- **Handy:** Wochenstreifen, darunter Tage untereinander, heute zuerst. Je Tag Band, wer wo ist, Magnete in drei Spalten, am Ende „+ Magnet“.
- **Ein Magnet im Feld** ist groß, zwei liegen quer übereinander. Ab drei: zwei und „+1“, ein Tipp öffnet den Tag.
- **Tagesabschnitt:** Uhrzeit vor 12 ist Vormittag, vor 18 Nachmittag, sonst Abend. Ohne Uhrzeit gilt der gewählte Abschnitt.

## 5. Bedienen

- **Anheften:** Magnet auf einen Tag ziehen **oder** antippen. Nach dem Ziehen hängt er sofort („Klack!“, für alle, ohne Uhrzeit), ein Tipp darauf ändert ihn. Nach dem Antippen kommt das Blatt: Wer ist dabei? · Welcher Tag? · Wann? · Jede Woche · Überraschung.
- **Umhängen:** hängenden Magneten auf einen anderen Tag ziehen, mit Rückgängig.
- **Abnehmen:** bei Serien zwei Knöpfe, „Nur diesen Tag“ und „Immer“. „Nur diesen Tag“ gibt es bisher auch im Kalender nicht und kommt dort mit dazu.
- **Wer ist wo?** Ein Tipp auf das Feld zeigt Arbeit, Zuhause, Kita, Mittagsschlaf, Urlaub, Krank, Frei und „Jede Woche so“.
- **Überraschung:** Eltern sehen den Inhalt mit 🎁. Kinder und der Wandbildschirm bekommen vom Server nur „Überraschung“ mit ❓, auch im Kalender und in Erinnerungen.

## 6. Rechte

- Nur Eltern und Admin sehen und bedienen die Seite „Woche“.
- **Kinder: vorerst keine Änderung.** Der Umschalter erscheint bei ihnen nicht. Eine eigene Kinderansicht („Meine Woche“, nur ansehen) kommt erst auf ausdrückliche Ansage des Product Owners.
- Private Termine bleiben wie in Spec 13 maskiert.

## 7. Daten

| Tabelle | Felder |
|---|---|
| `calendar_events` | neu `icon`, `card_group`, `day_part` (`MORNING`/`AFTERNOON`/`EVENING`), `is_surprise`, alle leer erlaubt bzw. 0 |
| `calendar_event_skips` | `event_uuid`, `skip_date`, UNIQUE. Ausgelassener Tag einer Serie |
| `planner_magnets` | eigene Magnete: `uuid`, `group_key`, `icon`, `title`, `archived_at` |
| `planner_places` | übliche Woche: `member_uuid`, `weekday`, `place` |
| `planner_place_days` | Abweichung an einem Datum: `member_uuid`, `place_date`, `place` (`NULL` = frei) |

- „Wer ist wo?“ liegt bewusst **nicht** im Kalender, sonst stünde dort jeden Tag „Arbeit“.
- Ohne Uhrzeit wird der Termin ganztägig gespeichert, `day_part` ordnet ihn im Planer ein.
- Eine Anfrage `GET /planner/week?start=` liefert alles für die Seite. Google-Termine: Bild nur geraten, nicht gespeichert.
- `WeatherService` fragt die laufende Woche ab (`past_days` und 7 statt 3 Tage voraus). Für Tage ohne Vorhersage steht kein Wetter.

## 8. Bausteine

Neu in `src/features/planner/`: `PlannerMagnet`, `PlannerGrid`, `PlannerDayCard` (Handy), `PlacesRow`, `DayRibbon`, `MagnetSheet`, `usePlannerWeek`, `magnetCatalogue`.
Gemeinsam mit der Tafel, dafür herausgelöst: Kasten (Suche, Gruppen, Ziehen), Ziehen mit Zielfeld statt nur „Tafel“, Bild- und Farbwahl für eigene Karten. Dazu `WeekSwitcher`, `ResponsiveDialog`, `UndoToast`, `ChoiceChips`, `SwitchRow`. Jede Datei unter 200 Zeilen.

## 9. Barrierefrei

Raster als `table`, jeder Magnet ist ein Knopf mit ganzem Satz („Fußball, Paul, Montag 16 Uhr, jede Woche“). Farbe trägt nie allein die Bedeutung. Tippflächen ab 44 px. Alles geht auch ohne Ziehen. Bei `prefers-reduced-motion` keine Fall-Bewegung.

## 10. Reihenfolge

1. Woche ansehen: Kalender, Schule, Ferien, Geburtstage, Wetter, geratene Bilder, „Wer ist wo?“
2. Magnete anheften, umhängen, abnehmen, eigene Magnete, Überraschung
3. Wandbildschirm
4. Kinderansicht, nur auf Ansage

## 11. Umgesetzt, und was anders ist als im Entwurf

- **Ganzer Tag** ist eine eigene Wahl im Blatt. Ein ganztägiger Termin hängt als Band unter dem Tag, nicht im Vormittag.
- **Ohne Uhrzeit keine Erinnerung.** „Nachmittags“ hat keinen Zeitpunkt, an dem es klingeln könnte.
- **Aufgaben** haben ebenfalls `icon` und `day_part`, sonst verlöre „Müll rausbringen“ sein Bild.
- **„Immer“ abnehmen** beendet die Serie ab diesem Tag, vergangene Wochen bleiben stehen. Im Kalender löscht „Alle Termine“ weiterhin die ganze Serie.
- **Abnehmen bei Serien** fragt in einem zweiten Schritt („Nur diesen Tag“ oder „Immer“, `RepeatRemoval`). Drei Knöpfe nebeneinander passten am Handy nicht.
- **Magnete aus „Wer ist wo?“** öffnen das Blatt für Orte. Dort lassen sich mehrere Wochentage auf einmal setzen. Schule und Ferien liegen nicht im Kasten, die kommen von selbst.
- **Wetter** kommt über eine eigene Anfrage, damit die Woche nicht auf den Wetterdienst wartet.
- **Laptop (1536 bis 1799 px):** schmaler Kasten und schmale Namensspalte. In engen Tagen stehen Bild und Name nebeneinander, Uhrzeit und Gesichter darunter.
- **Wand ab Full HD:** Bilder und Schrift deutlich größer, damit man sie aus zwei Metern liest.
- **Serien** rechnen in der Zeitzone des Haushalts (`CalendarRecurrenceExpander`). Vorher lagen ganztägige Serien einen Tag zu spät.
