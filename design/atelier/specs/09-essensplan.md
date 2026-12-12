# 09 · Essensplan „Wochentisch“

Freigegeben vom Product Owner am 12.12.2026.

**Verbindliche Bilder:** `reference/13-essensplan-desktop-1920x1080.webp` und `reference/14-essensplan-mobile-390x844.webp`.
**Maßreferenz:** `mockups-source/essensplan.html` und `mockups-source/essensplan-mobile.html`. Werte daraus ablesen, den Code nicht kopieren.
**Route:** `/meals` · Feature-Ordner `src/features/meals/`.

## 1. Was bleibt (nicht anfassen)

- **Daten und API:** `mealApi.ts`, `useMeals.ts`, die Typen in `types/meal.ts`, die Datenbank und alle Endpunkte bleiben unverändert.
- **Rechte:** Planen, Entfernen und Rezepte anlegen, bearbeiten oder löschen dürfen nur `ADMIN` und `PARENT` (`canManage`). Kinder sehen alles, aber ohne Bedien-Knöpfe.
- **Woche:** Sie beginnt am Montag (`weekStart`), Blättern um ±7 Tage, „Heute“ springt zur aktuellen Woche.
- **Dialoge:** `MealPlanDialog` (Rezept wählen oder eigenes Gericht eintippen), `RecipeDialog` (anlegen/bearbeiten), `ShoppingTransferDialog` (Zutaten skaliert auf eine Einkaufsliste) und der Lösch-Dialog behalten ihre Logik und Texte. Sie bekommen nur das Atelier-Aussehen.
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

### Rezept-Ansicht (neu, nur lesen)
- **Darstellung:** Drawer rechts (Desktop 480 px) bzw. Bottom-Sheet (Mobile).
- **Inhalt:**
  - Teller, Titel, Beschreibung
  - Meta-Chips: Kategorie, Min., Portionen
  - Zutaten als Liste (Menge plus Name)
  - Schritte nummeriert
- **Unten:** „Zutaten zum Einkauf“ und bei `canManage` zusätzlich „Bearbeiten“ (öffnet `RecipeDialog`).
- Alles kommt aus den vorhandenen `MealRecipe`-Daten.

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
