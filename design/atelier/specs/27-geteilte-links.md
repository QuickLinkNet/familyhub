**Status: vom Product Owner am 26.12.2026 ohne vorherigen Entwurf direkt zur Umsetzung freigegeben und umgesetzt.** Die Bilder zeigen deshalb die fertige Seite.

# 27 · Geteilte Links

Alle Links zu euren Alben an einem Ort. Man sieht sofort, was geteilt ist, wie lange es gilt und ob es jemand angesehen hat.

**Bilder:** `reference/124-geteilte-links-mobile-390x844.webp` (hell und Abend), `reference/125-geteilte-links-desktop-1280x728.webp`

**Route:** `/memories/links`, nur für Erwachsene. Kinder landen bei den Alben.

## 1. Wege dorthin

- **Handy und Tablet:** Ketten-Knopf oben auf der Seite „Erinnerungen“.
- **Desktop:** „Alle Links“ in der Karte „Für Oma, Opa und Freunde“.

## 2. Aufbau

- **Kopf:** „Geteilte Links · 4 aktiv“, Titel „Wer schaut *mit?*“, Knopf „Neuer Link“ (Taste `N`), darüber „Alle Alben“.
- **Karte je aktivem Link:** links ein kleiner Fotostapel mit echten Bildern, rechts Titel, Gültigkeit, PIN und „Zuletzt geöffnet: heute 14:57“. Darunter „Kopieren“, „Ändern“, „Beenden“.
- **Titel:** „Alle Alben“, der Name des Albums oder „3 Alben“ mit den Namen darunter.
- **Spalten:** so viele Karten zu mindestens 440 px, wie nebeneinander passen; am Handy eine, dort stehen die Angaben unter dem Stapel.
- **„Abgelaufen und beendet“:** Zeilen wie in Spec 17, zuerst vier, dann „Alle n ansehen“.

## 3. Regeln

- **Beenden** fragt an Ort und Stelle nach („Er gilt dann sofort nicht mehr.“) und lässt sich nicht zurücknehmen.
- **Verlängern** weckt einen abgelaufenen Link unter **derselben Adresse** wieder auf. Beendete bleiben zu.
- **Ändern:** Ohne neue Wahl bleiben Dauer und PIN, wie sie sind.
- **Kopieren** geht jetzt auch bei Links für ein einzelnes Album. Ältere Links ohne gespeicherte Adresse sagen das und lassen sich nur ändern oder beenden.
- **Zuletzt geöffnet** zählt erst, wenn die Alben zu sehen waren, nicht die PIN-Abfrage. Eigenes Öffnen zählt mit. Es wird nur der Zeitpunkt gespeichert, nicht wer es war.
- **Gelöschte Alben** verschwinden aus Auswahl und Liste.

## 4. Komponenten

| Komponente | Aufgabe |
|---|---|
| `SharedLinksPage`, `useSharedLinks` | Seite, beide Arten von Links zusammen |
| `sharedLinks` (utils) | Titel, Bilder, Reihenfolge |
| `SharedLinkCard`, `EndedLinks` | aktive Karte, vergangene Zeilen |
| `LinkDialog` | ein Formular für Erstellen, Ändern und Verlängern, genutzt von `FamilyLinkDialog` und `AlbumLinkDialog` |
| `LinkRow`, `useEndLink` | Zeile und Rückfrage, auch in der Karte auf „Erinnerungen“ |

Leerer Zustand: „Noch nichts geteilt“ mit „Link erstellen“. Es kommen keine neuen Tokens dazu.
