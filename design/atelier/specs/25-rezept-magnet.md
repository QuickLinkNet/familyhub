**Status: Entwurf vom 26.12.2026. Nicht umsetzen, bis der Product Owner freigibt.**

# 25 · Rezept-Magnet

Einen Rezept-Link teilen oder einfügen, und Foto, Zutaten, Mengen und Schritte sind da. Danach wischt die ganze Familie, was es gibt. Der Treffer steht im Essensplan, die Zutaten stehen auf der Einkaufsliste.

**Bilder:**
- `reference/118-rezept-magnet-fangen-desktop-1920x1080.webp`: Fangen, hell und Abend
- `reference/119-rezept-magnet-treffer-desktop-1920x1080.webp`: Treffer am gedeckten Tisch, hell und Abend
- `reference/120-rezept-magnet-mobile-390x844.webp`: Handy: Teilen, Gefangen, Wischen, Treffer, hell und Abend
- `reference/123-scanner-magnet-anleitung-desktop-1920x1080.webp`: Anleitung (zusammen mit Spec 26)

**Mockup-Quellen:** `mockups-source/magnet.html` (`?screen=fangen|treffer`), `magnet-mobile.html` (`?nur=…`), `scanner.html?screen=anleitung`, jeweils `?theme=dark`. Werte ablesen, Code nicht kopieren. Alle Rezepte, Bilder und die Seite `topfgucker.example` sind erfunden und selbst gezeichnet.

## 1. Platz

- Kein neuer Menüpunkt. Im Kopf des Essensplans stehen **„Rezept fangen“** und **„Was essen wir?“**. „Lieblingsgericht“ (selbst eintippen) bleibt im Regal unter „Neues Gericht“.
- Gefangene Rezepte sind normale Rezepte aus Spec 09 §8: gleiche Karte, gleiche Ansicht, gleicher Einkaufs-Dialog.

## 2. Fangen

| Gerät | Weg |
|---|---|
| Android | Im Browser „Teilen“, dann FamilyHub (`share_target` im Manifest). FamilyHub muss als App installiert sein. |
| iPhone, iPad | „Link kopieren“, in FamilyHub einfügen. Teilen direkt in Web-Apps erlaubt iOS nicht. |
| Computer | Link ins Feld einfügen |

1. Nach dem Einfügen startet das Fangen von selbst. Der Magnet zieht die Zutaten an (Reduced Motion: Bild steht).
2. Es erscheint eine **Vorschau**. Gespeichert wird erst mit „Ins Regal“, „Einplanen“ oder „Auf den Einkauf“.
3. Zutaten sind nach Bereichen im Laden sortiert und lassen sich auf andere Portionen umrechnen.
4. **„Habt ihr meist da“** (Salz, Öl, Mehl, Butter, Gewürze) ist nicht angehakt. Ändert die Familie einen Haken, merkt sich FamilyHub das für die nächsten Rezepte.
5. Der Link zur Ursprungsseite bleibt sichtbar am Rezept.

**Klappt eine Seite nicht:** „Diese Seite lässt uns nicht rein. Kopiere die Zutaten und füge sie hier ein.“ Aus dem Text werden dieselben Zeilen. Schon vorhandene Links öffnen das vorhandene Rezept.

## 3. Was essen wir?

- Ein Elternteil wählt eine freie Mahlzeit und startet. Alle mit Profil bekommen Bescheid und wischen am eigenen Gerät, Kinder auch.
- Vorgeschlagen werden bis zu 12 Rezepte aus dem Regal, zuerst neue und lange nicht gekochte. Was in den letzten 14 Tagen dran war, bleibt weg.
- **Treffer:** Wollen alle dasselbe, steht es sofort fest. Sonst gewinnt das Rezept mit den meisten Stimmen, sobald alle fertig sind oder ein Elternteil „Auszählen“ antippt. Bei Gleichstand wählt ein Elternteil.
- Der Treffer kommt in den Essensplan. Der Schalter „Zutaten gleich auf die Einkaufsliste“ ist beim Start an und abwählbar.
- „Auch beliebt“ zeigt die nächsten drei. Plus plant sie in eine freie Mahlzeit ein.
- Bedienung geht auch ohne Wischen: Knöpfe und Pfeiltasten.

## 4. Rechte

Fangen, Speichern, Einplanen und Starten: `ADMIN` und `PARENT`. Kinder wischen und sehen das Ergebnis.

## 5. Technik

- **Quelle:** strukturierte Rezeptdaten, die Rezeptseiten für Suchmaschinen mitliefern (`schema.org/Recipe`, JSON-LD, auch in `@graph`). Kostenlos, kein Konto, kein Schlüssel.
- **Getestet am 26.12.2026** (je ein Rezept, vom Arbeitsplatz aus): chefkoch.de, essen-und-trinken.de, eatsmarter.de, kitchenstories.com, gutekueche.at, emmikochteinfach.de. rewe.de lehnt automatische Abrufe ab.
- Der Server ruft die Seite einmal ab, wenn jemand sie teilt: nur `https`, keine privaten Netzadressen (auch nicht nach Weiterleitungen), höchstens 3 Weiterleitungen, 10 Sekunden, 3 MB. Kein Umgehen von Sperren oder Bezahlschranken.
- Text wird als reiner Text übernommen, nie als HTML. Das Foto läuft durch den vorhandenen `RecipePhotoService`.
- Mengen und Einheiten werden erkannt, sonst bleibt die Originalzeile stehen. Nichts wird erfunden.
- Rezepte bleiben in der Familie und werden nicht öffentlich geteilt.
- Neu in der Datenbank: Link am Rezept, Abstimmung mit Stimmen, gemerkte Vorräte. Neue fortlaufende Migration.

## 6. Vor dem Bauen prüfen

- Dieselben sechs Seiten vom **Live-Server** abrufen. Manche Seiten sperren Rechenzentren. Dann bleibt für diese Seiten der Weg über den Text.
