**Status: Entwurf vom 25.12.2026. Noch nicht freigegeben, nicht umsetzen.**

# 24 · Heimkino (nur für Erwachsene)

Eine gemeinsame Merkliste für Filme und Serien. Beide sagen, wie dringend sie etwas sehen wollen. Daraus entstehen drei Ranglisten: eine je Person und eine gemeinsame. Dazu kommen Trailer, Kinoabend, Noten nach dem Film und ein Rückblick.

**Bilder:**
- `reference/111-heimkino-filme-desktop-1920x1080.webp`: Merkliste Filme, hell und „Licht aus“
- `reference/112-heimkino-serien-desktop-1920x1080.webp`: Merkliste Serien, hell und „Licht aus“
- `reference/113-heimkino-eintragen-detail.webp`: Eintragen und Detailseite
- `reference/114-heimkino-treffer.webp`: Kinoabend, Treffer
- `reference/115-heimkino-rueckblick-1920x1080.webp`: Rückblick, hell und „Licht aus“
- `reference/116-heimkino-mobile-390x844.webp`: Handy: Merkliste, Detail, Eintragen, Serie, hell und „Licht aus“
- `reference/117-heimkino-mobile-abend-390x844.webp`: Handy: Wischen, Treffer, Bewerten, Aufdecken

**Mockup-Quellen:** `mockups-source/heimkino.html` (`?screen=filme|serien|eintragen|detail|kino|rueckblick`, `?theme=dark`) und `heimkino-mobile.html` (`?set=liste|abend`, `?nur=…`). Die Seiten sind anklickbar. Werte daraus ablesen, den Code nicht kopieren.

**Alle Titel, Plakate, Personen und Anbieter in den Mockups sind erfunden** und selbst gezeichnet. Echte Plakate gehören nicht ins öffentliche Repo.

## 1. Platz im Menü

- **Ein Eintrag „Heimkino“**, Route `/cinema`. Filme und Serien sind ein Umschalter auf der Seite, keine eigenen Menüpunkte.
- Neue Gruppe **„Freizeit“** mit Spiele und Heimkino. **Hilfe und Administration ziehen ins Profilmenü** (Hilfe steht dort schon). Das Menü wird dadurch um einen Punkt kürzer statt länger.
- Handy: unter „Mehr“. Kinder sehen den Eintrag nicht.

## 2. Aufbau

- **Bühne:** links die Top 10 der einen Person, rechts die der anderen, in der Mitte die Leinwand mit Platz 1 und darunter die gemeinsamen Plätze 2 bis 10.
- **Leinwand:** Breitbild des Titels mit Lichtschein in dessen Farben. Bei Serien zeigt sie stattdessen, was gerade läuft, und die gemeinsame Liste beginnt bei Platz 1.
- **Kleines Gesicht am Plakat** = wer den Titel eingetragen hat.
- **„Licht aus“** schaltet nur die vorhandene Darstellung auf dunkel und merkt sich nichts Eigenes.
- **Reiter:** Merkliste und Rückblick.
- Tablet (unter 1200): Leinwand oben, darunter die gemeinsame Liste, dann beide Personenlisten nebeneinander. Handy: eine Liste mit Umschalter Wir / Person / Person.

## 3. Eintragen

1. Ein Feld. Ab zwei Zeichen kommen Vorschläge, Filme und Serien gemischt. **Film oder Serie erkennt das System selbst.**
2. Titel antippen: Plakat, Handlung, Trailer, Laufzeit, Genre und Anbieter sind schon da.
3. Dringlichkeit wählen, fertig. Die andere Person bekommt Bescheid und bewertet selbst.
- Was schon auf der Liste steht, wird mit Platz angezeigt und nicht doppelt angelegt.
- **Nicht gefunden oder kein Zugang zur Datenbank:** „Trotzdem eintragen“ mit Titel und Art. Die Seite zeichnet dann ein schlichtes Plakat mit dem Titel.

## 4. Dringlichkeit und Rangfolge

| Flammen | Wort |
|---|---|
| 1 | Irgendwann |
| 2 | Mal sehen |
| 3 | Gern |
| 4 | Bald |
| 5 | Brennt! |

- **Eigene Liste:** erst nach Flammen, innerhalb einer Stufe selbst sortierbar (Ziehen, dazu Knöpfe „höher“ und „tiefer“). Zieht man über eine Stufengrenze, ändert sich die Stufe mit.
- **Gemeinsame Liste:** Summe der Flammen, höchstens 10. Bei Gleichstand zählt der höhere Mindestwert (beide wollen), danach die besseren Plätze, danach der ältere Eintrag.
- **Hat eine Person noch nicht bewertet**, steht der Titel unter „Wartet auf …“ und noch nicht in der gemeinsamen Liste.
- Filme und Serien haben immer getrennte Listen. Alles ab Platz 11 steht unter „Alle ansehen“.
- Flammen sind nur hier. Sterne bleiben den Kindern vorbehalten.

## 5. Detail

Trailer groß, Dringlichkeit beider Personen, Plätze, „Läuft bei“, wer wann eingetragen hat, Besetzung und **Gesprächsstoff** (kurze Kommentare). „Startet ihr um 20:45, seid ihr um 22:43 fertig“ rechnet mit der Laufzeit.

## 6. Kinoabend

1. Filter: Film oder Folge, höchstens wie lang, nur im Abo.
2. **Beide wischen auf dem eigenen Handy.** Wer was mag, bleibt geheim.
3. Sagen beide Ja, geht der Vorhang auf: **Treffer** mit Eintrittskarte, Beginn und Ende.
4. Kein Treffer nach allen Karten: Vorschlag mit der höchsten gemeinsamen Zahl.
- Abgleich per kurzer Abfrage alle 2 Sekunden, nur solange der Kinoabend offen ist. Eine Runde endet nach 3 Stunden.

## 7. Nach dem Film: Aufdecken

Jede Person gibt eine Note von 1 bis 10 und wenn sie mag einen Satz dazu. **Die Note der anderen Person bleibt verdeckt, bis beide bewertet haben.** Die API liefert sie vorher auch nicht aus. Danach drehen sich beide Karten gleichzeitig um.

## 8. Serien

- Staffel und Folge, ein Tipp auf „Folge 5 gesehen“ springt weiter.
- **„Nur zusammen“:** Fortschritt gilt für beide. Kommende Folgentitel sind verdeckt.
- Start einer neuen Staffel: Vorschlag für den Kalender, wenn die Datenbank einen Termin kennt.

## 9. Rückblick

- **Euer Geschmack:** Anteil der Titel mit höchstens 2 Punkten Abstand.
- **Wessen Tipps zünden?** Durchschnittsnote, die die *andere* Person für die eigenen Einträge gibt.
- **Größter Streitfall:** größter Abstand der Noten.
- **Wer mag was?** Durchschnittsnote je Genre, ab 3 bewerteten Titeln, einig oben, uneinig unten.
- **Lieblinge:** Nummer 1 jeder Person und die gemeinsame (Rangfolge wie §4, mit Noten).
- **Zuletzt gesehen** als Kartenabrisse, dazu Anzahl und gemeinsame Stunden im Jahr.
- Unter 5 bewerteten Titeln zeigt der Rückblick nur die Kartenabrisse und einen freundlichen Hinweis.

## 10. Rechte

- Nur `PARENT` und `ADMIN`. Kinder bekommen auf allen Endpunkten 403, nicht nur einen versteckten Menüpunkt.
- **Nie** im Wandmodus, in „Mein Tag“, in der Suche der Kinder oder in deren Benachrichtigungen.
- Jede Person ändert nur eigene Flammen, Noten und Kommentare. Eintragen und Entfernen darf jede erwachsene Person, Entfernen mit Rückgängig.
- Kalendereintrag „Kinoabend“: vor dem Bau prüfen, ob er nur für Erwachsene sichtbar angelegt werden kann. Sonst neutral „Abend zu zweit“ und ohne Filmtitel.

## 11. Filmdaten

Quelle: **TMDB** (themoviedb.org), geprüft am 25.12.2026.

- Kostenlos für nicht kommerzielle Nutzung. Eigener Zugangsschlüssel nötig, **nur auf dem Server** in der Konfiguration, nie im Repo oder im Browser.
- Suche für Filme und Serien in einem Aufruf (`search/multi`), Details mit Trailer und Anbietern in einem weiteren (`append_to_response`), Sprache `de-DE`, Region `DE`.
- **Pflicht:** TMDB-Logo und Hinweistext in Hilfe → Quellen. Bei „Läuft bei“ steht **JustWatch** als Quelle. Es gibt keine Direktlinks zu den Anbietern.
- **Zwischenspeichern höchstens 6 Monate**, danach neu laden. Vorschlag: Anbieter wöchentlich, Rest nach 90 Tagen.
- Plakate lädt und speichert der Server unter `storage/`, damit der Browser keine fremden Adressen aufruft.
- **Trailer** lädt erst beim Antippen (YouTube im Modus ohne Cookies). Vorher ist es nur ein Bild. Fehlt ein deutscher Trailer, kommt der englische, sonst kein Knopf.

## 12. Datenmodell (Vorschlag)

| Tabelle | Inhalt |
|---|---|
| `cinema_titles` | `family_id`, `kind` (movie, series), `tmdb_id` NULL, Titel, Jahr, Laufzeit, Staffeln, Genre, Handlung, Bildpfade, Trailer, Anbieter, `synced_at`, `status` (wish, watching, seen, dropped), `added_by`, `created_at`. Eindeutig: `family_id, kind, tmdb_id` |
| `cinema_wishes` | `title_id`, `member_id`, `urgency` 1 bis 5, `sort` |
| `cinema_ratings` | `title_id`, `member_id`, `score` 1 bis 10, `sentence` NULL |
| `cinema_progress` | `title_id`, `season`, `episode`, `seen_at` |
| `cinema_comments` | `title_id`, `member_id`, Text |
| `cinema_nights`, `cinema_votes` | Kinoabend-Runde und geheime Stimmen |

Neue Migration mit der nächsten freien Nummer. PHP 8.0 beachten.

## 13. Bausteine

**Wiederverwenden:** `PageHeading`, `ResponsiveDialog`, `ConfirmDialog`, `UndoToast`, `MemberAvatar`, `AvatarStack`, `ConfettiBurst`, `StatePanel`, `SwitchRow`, `FormField`, `SectionHeading`.

**Neu:** Atome `FlameScale`, `PosterImage`, `DuoMeter` (Zehner-Balken). Moleküle `RankRow`, `PosterRankTile`, `UrgencyPicker`, `TicketStub`. Organismen `CinemaScreen` (Leinwand), `RankList`, `TitleSearch`, `SwipeDeck`, `CurtainStage`, `RevealCards`. Ablage `src/features/cinema/`, Dateien unter 200 Zeilen.

**Farben:** neue Token in `src/theme/` für kräftige Personenfarben auf Balken und Flammen (hell `#c4693f` / `#80549c`, dunkel `#cf7a4e` / `#a87fd0`), dazu Vorhangrot, Kartenpapier und Gold. Die gedeckten Avatarfarben sind als Balkenfarben zu ähnlich. Bei frei gewählten Mitgliederfarben muss die Ableitung denselben Abstand halten.

## 14. Barrierefreiheit

- Flammen und Balken haben immer einen Text („Jonas: 4 von 5, Bald“). Person nie nur über Farbe: Gesicht, Name oder feste Seite.
- Wischen geht immer auch über die Knöpfe Nein und Ja und mit den Pfeiltasten.
- Weniger Bewegung: Vorhang, Konfetti und Umdrehen werden zu einfachem Einblenden. Lichtschein ohne Animation, im Sparmodus aus.
- Trefferflächen mindestens 44 px, Kontraste mit `tools/contrast-check.mjs` prüfen.

## 15. Reihenfolge der Umsetzung

1. **Merkliste:** Eintragen mit Filmdaten, Flammen, drei Top 10, Detail mit Trailer, Menü.
2. **Gesehen:** Aufdecken, Serien-Fortschritt, Rückblick.
3. **Kinoabend:** Wischen, Treffer, Eintrittskarte, Kalender.

Jede Stufe ist für sich nutzbar.

## 16. Offen für die Freigabe

- Name „Heimkino“ und der Platz unter „Freizeit“.
- Umzug von Hilfe und Administration ins Profilmenü.
- TMDB als Quelle (braucht einen kostenlosen Zugang des Betreibers).
