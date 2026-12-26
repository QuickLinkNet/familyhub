**Status: Entwurf vom 26.12.2026. Nicht umsetzen, bis der Product Owner freigibt.**

# 26 · Leer? Piep! (Strichcode-Scanner)

Packung leer, Strichcode vor das Handy halten, wegwerfen. Das Produkt steht mit Bild auf der Einkaufsliste. Niemand tippt etwas.

**Bilder:**
- `reference/121-scanner-mobile-390x844.webp`: Handy: Kamera, Fertig, Liste mit Bildern, Unbekanntes, hell und Abend
- `reference/122-scanner-einkauf-desktop-1920x1080.webp`: Einkauf mit Bildern, hell und Abend
- `reference/123-scanner-magnet-anleitung-desktop-1920x1080.webp`: Anleitung mit Probe-Code, hell und Abend

**Mockup-Quellen:** `mockups-source/scanner.html` (`?screen=liste|anleitung`), `scanner-mobile.html` (`?nur=kamera|fertig|liste|neues`), jeweils `?theme=dark`. Alle Marken, Packungen und Codes sind erfunden.

## 1. Scannen

- Knopf **„Scannen“** im Eingabefeld der Einkaufsliste. Am Computer öffnet „Handy als Scanner“ die Anleitung.
- Die Kamera bleibt offen, ein Produkt nach dem anderen. Treffer: Ton, kurzes Vibrieren, Karte mit Bild, „Auf dem Wocheneinkauf“. Rückgängig wie in Spec 11.
- Derselbe Code zählt erst nach 2 Sekunden wieder. **Steht das Produkt schon drauf, steigt die Menge**, es entsteht keine zweite Zeile.
- „Fertig“ zeigt alles auf einmal, Mengen lassen sich dort ändern.
- **Zweiter Modus „Im Laden: abhaken“:** Produkt in den Wagen, scannen, die Zeile ist abgehakt.
- Ziel ist die zuletzt benutzte Liste, oben umschaltbar.

## 2. Unbekannt

Kennt niemand den Code, fragt FamilyHub **genau einmal**: Foto, Name, Bereich. Danach kennt es ihn für immer. Name und Bereich lassen sich auch bei bekannten Produkten ändern („Papas Kaffee“), das eigene Wort gewinnt.

## 3. Liste mit Bildern

- Artikel mit bekanntem Produkt zeigen das Bild, alle anderen das Zeichen ihres Bereichs. Tippen und Mengen bleiben wie in Spec 11.
- **„Geht bei euch oft leer“:** mindestens dreimal in 60 Tagen gescannt und gerade nicht auf der Liste, höchstens sechs. Unter drei Produkten ist die Karte ausgeblendet.
- **„… scannt gerade“** erscheint, wenn der letzte Scan jünger als 2 Minuten ist, sonst ist die Karte weg.
- Tablet: gleiche Reihenfolge in einer Spalte. Unter 600: Handy-Ansicht.

## 4. Rechte

Scannen dürfen alle, die heute Artikel eintragen dürfen, also auch Kinder. Gemerkte Produkte ändern oder löschen: `ADMIN` und `PARENT`.

## 5. Zustände

| Fall | Text |
|---|---|
| Kamera abgelehnt | „Ohne Kamera kein Piep.“ Dazu die Schritte zum Erlauben für dieses Gerät und das Feld „Nummer eintippen“ |
| Kein Netz | Codes werden gesammelt und später nachgeschlagen |
| Datenbank antwortet nicht | Eintrag wie „Unbekannt“, Foto und Name später ergänzbar |
| Zu dunkel | Licht-Knopf hebt sich hervor, wo das Gerät ihn anbietet |

## 6. Technik

- **Lesen:** eingebauter `BarcodeDetector`, wo vorhanden (Android). Sonst `zxing-wasm` (MIT-Lizenz, etwa 420 KB komprimiert) vom eigenen Server, erst beim Öffnen des Scanners geladen. Das betrifft vor allem iPhones. Formate: EAN-13, EAN-8, UPC-A, UPC-E.
- **Getestet:** erzeugte EAN-13-Codes gerade, schräg, klein mit Rauschen und auf dem Kopf, jeweils unter 0,1 Sekunden am PC. Noch offen: echte Handykameras.
- **Kamerabilder bleiben auf dem Handy.** Nach außen geht nur die Nummer des Strichcodes, und nur beim ersten Mal, über den eigenen Server.
- **Reihenfolge:** eigenes Gedächtnis, dann Open Food Facts, dann „Unbekannt“.
- **Open Food Facts:** Lesen ohne Konto und Schlüssel, höchstens 15 Produkte pro Minute. Der Server hält das Limit ein und meldet sich mit neutralem App-Namen, ohne persönliche Daten.
- **Lizenz:** Daten ODbL, Bilder CC BY-SA. Quellenangabe mit Link in Anleitung, Hilfe und Produktansicht. Bilder kommen über den eigenen Server.
- **Abdeckung:** Lebensmittel gut (Stichprobe 6 von 6). Drogerie und Haushalt lückenhaft, dafür gibt es §2.
- Neu in der Datenbank: Produkte je Familie (Code, Name, Marke, Menge, Bereich, Bild) und Scans. Neue fortlaufende Migration.

## 7. Anleitung

- Drei Schritte und ein **Probe-Code** (`2012345000018`, Nummernkreis für interne Zwecke). Er löst Ton und Glückwunsch aus und landet nie auf der Liste. „Dein Scanner läuft“ erscheint erst nach dem echten Scan.
- Beim Rezept-Magneten: Umschalter Android oder iPhone/Computer, vorausgewählt nach Gerät. Die Links öffnen die getesteten Seiten in einem neuen Fenster.
