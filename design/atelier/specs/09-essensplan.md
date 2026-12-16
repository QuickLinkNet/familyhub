# 09 · Essensplan „Wochentisch“

Freigegeben vom Product Owner am 12.12.2026. **Abschnitt 8 (Rezept: Zutaten, Foto, Detail-Ansicht) freigegeben am 15.12.2026. Er hat Vorrang vor allen älteren Aussagen dieser Datei.**

**Verbindliche Bilder:** `reference/13-essensplan-desktop-1920x1080.webp` und `reference/14-essensplan-mobile-390x844.webp`.
**Maßreferenz:** `mockups-source/essensplan.html` und `mockups-source/essensplan-mobile.html`. Werte daraus ablesen, den Code nicht kopieren.
**Route:** `/meals` · Feature-Ordner `src/features/meals/`.

## 1. Was bleibt (nicht anfassen)

- **Daten und API:** `mealApi.ts`, `useMeals.ts`, die Typen in `types/meal.ts`, die Datenbank und alle Endpunkte bleiben unverändert. **Ausnahmen:** Rezeptfoto (§8.3) und Umrechnung von Spannen (§8.1).
- **Rechte:** Planen, Entfernen und Rezepte anlegen, bearbeiten oder löschen dürfen nur `ADMIN` und `PARENT` (`canManage`). Kinder sehen alles, aber ohne Bedien-Knöpfe.
- **Woche:** Sie beginnt am Montag (`weekStart`), Blättern um ±7 Tage, „Heute“ springt zur aktuellen Woche.
- **Dialoge:** `MealPlanDialog` (Rezept wählen oder eigenes Gericht eintippen), `RecipeDialog` (anlegen/bearbeiten), `ShoppingTransferDialog` (Zutaten skaliert auf eine Einkaufsliste) und der Lösch-Dialog behalten ihre Logik und Texte. Sie bekommen nur das Atelier-Aussehen. **Ausnahme:** `RecipeDialog` bekommt neue Felder (§8.1–8.3), `ShoppingTransferDialog` übernimmt die gewählten Portionen (§8.4).
- **Entfernen:** Das × an einem geplanten Eintrag entfernt ihn wie heute sofort.

## 2. Aufbau

| Gerät | Aufbau |
|---|---|
| **Desktop ≥ 1200** | Kopf → darunter zwei Spalten: **Wochentisch** (flexibel) + rechte Spalte 392 px (**Heute** und **Woche im Blick**) → darunter über die volle Breite das **Regal** mit Lieblingsgerichten (7 Plätze, der letzte ist „Neues Gericht“). |
| **Tablet 600–1199** | Kopf → Wochentisch über die volle Breite → Heute und Woche im Blick nebeneinander → Regal als waagerechte Wischleiste. |
| **Mobile < 600** | Kopf → **Tagesleiste** (7 Tage) → gewählter Tag: Abendessen als große Karte, Frühstück und Mittag als Liste → Regal als Wischleiste. Untere Tab-Leiste wie in Referenz 03, aktiv ist „Mehr“. |

## 3. Elemente im Detail

### Kopf
- **Eyebrow:** `Essensplan · Woche {KW} · {von} – {bis}` (Mobile: `Essensplan · 7. – 13. Dez.`).
- **Titel:** Desktop „Was kommt diese Woche *auf den Tisch?*“, Mobile „Was gibt’s *heute?*“. Der kursive Teil ist in Caveat, Ton-Farbe, mit Unterstreichungs-Doodle wie in der Übersicht.
- **Aktionen rechts:**
  - Wochen-Pille `‹ 7. – 13. Dez. ›` (ersetzt `MealWeekNavigator`)
  - Knopf „Heute“
  - Primär-Knopf „+ Lieblingsgericht“ (nur bei `canManage`)
  - Mobile: nur ein Kalender-Knopf, der eine Wochenauswahl öffnet

### Wochentisch (Desktop/Tablet)
- **Raster:** Kopfspalte 74 px plus 7 Tagesspalten, Kopfzeile 62 px plus 3 gleich hohe Zeilen, Abstand 10 px.
- **Tageskopf:** Wochentag als Eyebrow (`MO`), darüber das Datum groß in Instrument Serif 32 px.
- **Zeilenkopf:** Symbol plus Text. Frühstück = Sonnenaufgang (Butter-Ton), Mittag = Sonne (Ton), Abend = Mond (Salbei). Die Symbole stehen als `m-early` und `m-noon` in der Mockup-Quelle; sie werden als neue Icons ins Icon-Set übernommen. **Die Emojis ☕ 🥗 🍽️ aus `mealMeta` werden nicht mehr angezeigt.**
- **Heute:**
  - Die ganze Spalte ist mit Salbei hinterlegt (Verlauf 16 % → 7 %, Rand Salbei 22 %, Radius 22).
  - Darüber sitzt eine Pille „Heute“ (Salbei 500, weiß).
  - Datum und Wochentag sind in Salbei 700.
- **Vergangene Tage:** Kopf und Zellen mit 55 % Deckkraft. Sie bleiben bedienbar.
- **Zelle mit Rezept:**
  - Teller (42 px, Kreis in `recipe.color`, innen 30 %, außen 14 %) mit `recipe.icon`
  - Titel 14 px/700, höchstens 2 Zeilen
  - unten Uhr-Symbol plus `prepMinutes` Min., nur wenn ein Wert vorhanden ist
- **Freier Eintrag (ohne Rezept):** Eyebrow „Notiz“, darunter der Titel. Die `note` steht in Caveat 18 px in Ton-Farbe darunter.
- **Leere Zelle:** transparent, 1,5 px gestrichelter Rand, kleines „+“ in der Mitte. Kein Text „Noch offen“ mehr.
  - Die erste leere Zelle ab heute heißt „+ Planen“ mit Salbei-Rand, damit man den Einstieg sieht.
  - Ohne `canManage` bleibt die leere Zelle ohne „+“.
- **Hover/Fokus** einer gefüllten Zelle: 2 px Salbei-Ring, oben rechts ein runder ×-Knopf (Entfernen, nur bei `canManage`).
- **Klick** auf eine leere Zelle öffnet `MealPlanDialog` für dieses Datum und diese Mahlzeit. Ein Klick auf eine gefüllte Zelle mit Rezept öffnet die Rezept-Ansicht (siehe unten).

### Heute (Akzentkarte, `.ember`-Fläche in Salbei) · `MealTodayPanel`
- Eyebrow „Heute · {Wochentag}“ mit Live-Punkt.
- **Hauptgericht:** Das Abendessen steht groß, mit Teller 68 px, Titel in Instrument Serif 29 px und Meta (Min., Portionen). Fehlt das Abendessen, rückt das späteste geplante Essen nach.
- Die beiden anderen Mahlzeiten stehen als kleine Glas-Kacheln darunter (Eyebrow plus Titel).
- **Knöpfe:**
  - „Zutaten zum Einkauf“ öffnet den bestehenden `ShoppingTransferDialog` für dieses Rezept.
  - „Rezept“ öffnet die Rezept-Ansicht.
  - Beide gibt es nur, wenn das Hauptgericht ein Rezept hat.
- **Nichts geplant:** Text „Für heute ist noch nichts geplant.“ und ein Knopf „Abendessen planen“ (nur bei `canManage`).

### Woche im Blick
- Ring mit `{geplant} von 21`, daneben „{n} von 21 Mahlzeiten geplant“ und „Noch frei: {21 − n}“. Steht in einer Mahlzeiten-Zeile die Mehrheit der freien Felder, folgt „· meist mittags/morgens/abends“.
- **„Zutaten aus dem Plan“:** alle Rezepte der Woche ab heute, die Zutaten haben. Jede Zeile hat Teller, Titel, `{Wochentag} · {n} Zutaten` und einen Einkaufswagen-Knopf (öffnet `ShoppingTransferDialog`). Bei Platzmangel wird die Liste gescrollt.
- Keine Liste, wenn kein Rezept Zutaten hat.

### Regal (Lieblingsgerichte)
- Kartenkopf: Buch-Symbol, „Lieblingsgerichte“, „· {n} im Regal“.
- **Filter rechts:** Segment-Schalter „Alle“ plus die Kategorien, die tatsächlich vorkommen. Labels kommen aus `recipeCategoryMeta`, ohne Emoji.
- **Karte:**
  - Teller 52 px
  - Kategorie als Eyebrow rechts oben
  - Titel 15 px/700
  - Meta: Uhr plus Min., Personen plus Portionen, `{n} Zutaten`
  - Knöpfe:
    - „Einplanen“ öffnet `MealPlanDialog` mit dem Rezept vorausgewählt. Datum ist der nächste freie Abend ab heute, Datum und Mahlzeit sind im Dialog änderbar.
    - Einkaufswagen öffnet `ShoppingTransferDialog`.
  - Bearbeiten und Löschen liegen hinter einem „…“-Menü auf der Karte (nur bei `canManage`).
- **Letzter Platz:** gestrichelte Karte „+ Neues Gericht“ mit Caveat-Zeile „Was mögt ihr besonders gern?“ (nur bei `canManage`).
- **Leer:** nur die Karte „Neues Gericht“, daneben in Caveat „Euer Regal ist noch leer. Ihr könnt trotzdem jede Mahlzeit direkt eintragen.“

### Rezept-Ansicht (nur lesen)
**Ersetzt durch §8.4.**

### Mobile im Detail
- **Tagesleiste:** 7 Pillen mit Wochentag, Datum und 3 Punkten (Früh/Mittag/Abend; gefüllt = Salbei).
  - Gewählter Tag: Salbei-Verlauf, gefüllte Punkte in Butter.
  - Vergangene Tage haben 55 % Deckkraft.
  - Wischen über den Tag-Inhalt wechselt den Tag. Am Wochenrand wird zur nächsten oder vorherigen Woche geblättert.
- **Abschnittskopf:** „Mittwoch, 9. Dezember“ und rechts „{n} von 3“.
- **Abendessen-Karte:** wie die Heute-Karte, verkleinert. Knöpfe „Zum Einkauf“ und „Rezept“.
- **Frühstück/Mittag:** Liste in einer Glaskarte, je 60 px hoch. Links das Mahlzeit-Symbol, rechts der Teller mit Emoji (nur bei Rezept). Eine leere Zeile zeigt „+ planen“.
- **Regal:** Karten 150 px breit, zum Wischen. Rechts im Kopf „Alle {n} ›“ öffnet die Liste aller Gerichte.

## 4. Zustände

| Zustand | So sieht es aus |
|---|---|
| Laden | Skelett: 7 × 3 Zellen in Glas-Grau, rechte Spalte als zwei Skelett-Karten. Kein zentraler Spinner mehr |
| Fehler | Leerzustand-Karte „Der Essensplan konnte gerade nicht geladen werden.“ + [Erneut versuchen] (`refetch`) |
| Leere Woche | Alle Zellen gestrichelt, Heute-Karte zeigt „noch nichts geplant“, Ring 0 von 21 |
| Kein Regal | siehe Regal → Leer |
| Kind angemeldet | keine +, ×, Einplanen-, Bearbeiten- oder Neu-Knöpfe; Einkaufswagen bleibt (wie heute) |
| Langer Titel | Zelle 2 Zeilen mit Auslassung, voller Titel im `title`/`aria-label` |
| Abend & Nacht | Dunkles Glas laut Tokens (wie Referenz 04/06), Heute-Spalte Salbei 22 % auf Nacht-Fläche, Teller behalten ihre Farbe gedämpft (60 %) |

## 5. Bedienung & Barrierefreiheit

- **Wochentisch ist eine Tabelle:** `role="grid"`, Zeilen- und Spaltenköpfe als `rowheader`/`columnheader`. Die Pfeiltasten bewegen den Fokus (roving tabindex), Enter öffnet, Entf entfernt (bei `canManage`).
- **Zellen-Label:** z. B. „Donnerstag, 10. Dezember, Abendessen: Gemüse-Curry, 35 Minuten“ bzw. „… Mittagessen: frei, planen“.
- **Heute-Spalte:** `aria-current="date"`.
- **Tagesleiste (Mobile):** `role="tablist"`, Tage als `tab` mit `aria-selected`. Die Punkte werden vorgelesen („2 von 3 geplant“).
- **Mindestgrößen:** Treffer mindestens 44 × 44 px auf Touch (die ×-Knöpfe bekommen eine unsichtbare Vergrößerung).
- **Bewegung:** Beim Einplanen „setzt“ sich der Teller 240 ms ease-out in die Zelle. Bei `prefers-reduced-motion` gibt es keine Animation.

## 6. Komponenten (je < 200 Zeilen, lesbar formatiert)

Die heutigen Meal-Komponenten stehen teilweise in sehr langen Einzeilern. Neue und umgebaute Dateien werden normal formatiert (Prettier-Stil), eine JSX-Ebene pro Zeile.

| Komponente | Ebene | Aufgabe |
|---|---|---|
| `MealPlate` | atom | Teller-Kreis in Rezeptfarbe mit Icon, Größen sm/md/lg |
| `MealTypeIcon` | atom | Sonnenaufgang/Sonne/Mond je `MealType` |
| `MealWeekHeader` | molecule | Kopf mit Eyebrow, Titel, Wochen-Pille, Heute, Lieblingsgericht |
| `MealWeekTable` | organism | Raster, Tagesköpfe, Heute-Spalte, Tastatur |
| `MealSlotCell` | molecule | Zelle: Rezept / Notiz / leer / Hover-× |
| `MealTodayPanel` | organism | Akzentkarte Heute auf der Essensplan-Seite (nicht verwechseln mit dem Dashboard-Widget `MealTodayCard` aus `02 §6`; gemeinsame Teile wie `MealPlate` werden geteilt) |
| `MealWeekSummary` | organism | Ring + „Zutaten aus dem Plan“ |
| `RecipeShelf` + `RecipeShelfCard` | organism / molecule | Regal mit Filter |
| `RecipeDetailDrawer` | organism | Rezept-Ansicht (nur lesen) |
| `MealDayStrip` + `MealDayView` | organism | Mobile: Tagesleiste und Tagesansicht |

`MealDayCard`, `MealWeekNavigator` und `RecipeCard` entfallen, wenn sie nirgends mehr gebraucht werden. Farben nur über Theme und `--fh-*`; Rezeptfarben (`recipe.color`) sind Daten und dürfen per `color-mix` / `alpha()` verwendet werden.

## 7. Abnahme

- [ ] Desktop 1920 × 1080 neben `reference/13`, Mobile 390 × 844 neben `reference/14`, jeweils hell; dazu Desktop und Mobile im Abendmodus.
- [ ] Demo-Woche wie im Mockup: 11 Einträge, davon 3 freie Notizen und ein Rezept am Sonntagmittag.
- [ ] Planen über leere Zelle, über „Einplanen“ im Regal (vorausgewählt) und Entfernen über ×.
- [ ] Zutaten zum Einkauf aus Heute-Karte, Woche im Blick und Regal öffnen denselben Dialog.
- [ ] Rezept-Ansicht zeigt Zutaten und Schritte, „Bearbeiten“ nur für Eltern/Admin.
- [ ] Als Kind angemeldet: keine Bearbeitungs-Knöpfe sichtbar, Planen nicht möglich.
- [ ] Wochenwechsel vor/zurück/Heute, Heute-Spalte nur in der aktuellen Woche.
- [ ] Laden, Fehler, leere Woche, leeres Regal geprüft.
- [ ] Tastatur: Pfeiltasten im Raster, Enter, Entf; Screenreader-Labels der Zellen.
- [ ] Keine Emojis als Mahlzeit-Symbole, keine Hex-Farben in Komponenten (`no-raw-colors.mjs`), alle Dateien < 200 Zeilen.
- [ ] Charakterisierungs-Tests aus Phase 0 für den Essensplan bleiben grün.

## 8. Rezept: Zutaten, Foto, Detail-Ansicht (freigegeben 15.12.2026)

**Verbindliche Bilder:** `reference/45–51`.
**Maßreferenz:** `mockups-source/rezept.html` mit `?v=form`, `sym`, `detail`, `nophoto`, `mform`, `mdetail`, jeweils auch mit `&dark`.
**Reihenfolge:** 8.1 und 8.2 zuerst, danach 8.3 und 8.4. Branch `feature/atelier-rezept`.
Das Essen in den Bildern ist eine gezeichnete Beispielgrafik (`rezept-bild.js`) und kommt nicht in die App.

### 8.1 Zutaten: Menge, Einheit, Zutat, Im Laden

- **Desktop-Zeile:** Menge 78 px (rechtsbündig) · Einheit 128 px · Zutat flexibel · „Im Laden“ 152 px · Papierkorb 40 px. Feldhöhe 46 px.
- **Mobile:** Zutat oben, darunter Menge, Einheit, Im Laden.
- **Einheiten:** g, kg, ml, l, Stück, EL, TL, Prise, Bund, Packung, Dose, Becher, Zehe, Scheibe, ohne. Auswahl als Kachel-Menü mit 3 Spalten. Eine neue Zutat startet mit „ohne“.
- **„Im Laden“** ersetzt das Wort „Bereich“ (Supermarkt-Regal für die Einkaufsliste):
  - Wird aus dem Namen der Zutat erkannt (Mehl = Vorrat, Zwiebeln = Obst & Gemüse), über eine kleine Wörterliste im Frontend.
  - Antippen ändert den Wert. Nicht erkannt = Sonstiges. Von Hand Gewähltes wird nie überschrieben.
- **Speichern:** keine neue Spalte. Menge und Einheit stehen zusammen im vorhandenen Feld `quantity`, z. B. „500 g“ (höchstens 30 Zeichen). Beim Öffnen wird getrennt. Alte Werte mit unbekannter Einheit bleiben unverändert erhalten.
- **Fehler mit beheben:** `scaleQuantity` rechnet bei Spannen nur die erste Zahl um. „3–4 Stück“ × 2 muss „6–8 Stück“ ergeben.

### 8.2 Symbole

- 12 Teller mit 52 px in voller Farbe, kein Grau. Gewählt = Salbei-Ring 3 px. Darunter die Tellerfarbe (`reference/47`).
- Die Auswahl erscheint nur, solange das Gericht kein Foto hat.

### 8.3 Foto zum Gericht

- **Fläche** im Formular oben links, 252 × 190 px, Radius 20. Ohne Foto gestrichelt mit „Foto hinzufügen“ (klicken oder hineinziehen), mit Foto „Foto ändern“ und Papierkorb. Mobile: Kamera oder Galerie.
- **Regeln:** JPG, PNG, WebP, höchstens 8 MB, ein Foto je Gericht. Das Frontend verkleinert vor dem Hochladen auf höchstens 1600 px.
- **Zu sehen in:** Formular, Detail-Ansicht, Regal, Wochentisch und „Heute“. In den letzten drei rund im Teller, Größen wie in §3. Ohne Foto bleibt der Teller mit Symbol.
- **Ablauf:** erst das Gericht speichern, dann das Foto hochladen. Klappt nur das Foto nicht, bleibt das Gericht erhalten: „Foto nicht gespeichert. Nochmal versuchen“.
- **Entfernen:** sofort weg, 5 s Rückgängig (`UndoToast`).
- **Server (freigegeben):**
  - neue Migration mit Foto-Spalten in `meal_recipes` (nächste freie Nummer)
  - eigener Ordner unter `storage`, nicht öffentlich und nicht im Git
  - Routen zum Hochladen, Anzeigen und Löschen, Vorlage `WallPresentationService.php` (Größe und Dateityp prüfen)
  - Ändern nur `ADMIN` und `PARENT`, Anzeigen nur mit Anmeldung
  - Beim Ändern, Entfernen und Löschen des Gerichts bleibt keine alte Datei liegen
- **Sicherung:** Fotos gehören in Sicherung und Wiederherstellung (`PortableArchiveService.php`). Alte Sicherungen ohne Rezeptfotos funktionieren weiter.

### 8.4 Detail-Ansicht · `RecipeDetailDrawer`

| | Desktop/Tablet | Mobile |
|---|---|---|
| Fläche | rechts, 560 px breit, 20 px Abstand, Radius 34 | Blatt von unten, 44 px Abstand oben, Radius 30 |
| Bild | 300 px hoch | 232 px hoch |
| Name | Instrument Serif 44 px | 36 px |

- **Kopf:** Bild mit dunklem Verlauf, darauf Kategorie, Name, Minuten, Zahl der Zutaten. Ohne Foto: 236 px hoch in der Tellerfarbe mit Teller 104 px und Symbol (`reference/50`).
- **Beschreibung:** falls vorhanden, über den Zutaten.
- **Zutaten:** Menge und Einheit fett und rechtsbündig (104 px), daneben die Zutat, feine Trennlinien.
- **Portionen:** − und + (1 bis 50) rechnen die Mengen sofort um, darunter „umgerechnet von {n} Portionen“. Das Rezept wird nicht geändert. Geöffnet wird immer mit den Portionen des Rezepts. Frontend und Server rechnen gleich.
- **Zubereitung:** nummerierte Schritte, 16 px.
- **Fuß (immer sichtbar):** „Zum Einkauf“ (mit den gewählten Portionen), „Einplanen“ (`MealPlanDialog` mit diesem Gericht), Stift = Bearbeiten. Kinder sehen nur „Zum Einkauf“.
- **Leer:** „Noch keine Zutaten“, „Zum Einkauf“ ist aus. Ohne Schritte entfällt die Zubereitung.
- **Schließen:** Escape und ×, der Fokus geht zurück zur Karte.

### 8.5 Abnahme

- [ ] Desktop, Tablet und Mobile neben `reference/45–51`, hell und Abend. Touch-Ziele mindestens 44 px.
- [ ] 500 + g + Mehl gespeichert und neu geöffnet: alle Felder stimmen. Einkaufsliste zeigt „500 g“ im richtigen Regal.
- [ ] Alte Rezepte öffnen und speichern verliert keine Angabe.
- [ ] Tests für Spannen, Brüche und Kommazahlen sind grün.
- [ ] 4 auf 6 Portionen: aus 500 g werden 750 g, in Anzeige und Einkaufsliste gleich.
- [ ] Foto hinzufügen, ändern, entfernen am PC und am Handy. Falscher Typ und zu große Datei zeigen eine klare Meldung.
- [ ] Kinder sehen das Foto ohne Knöpfe zum Ändern. Ohne Anmeldung wird kein Foto ausgeliefert.
- [ ] Sicherung und Wiederherstellung mit Foto und mit alter Sicherung ohne Foto getestet.
- [ ] Lange Namen und 50 Zutaten: Nur der Inhalt scrollt.
