# Spec 29 · Musik

Kinder spielen ihre eigenen Lieder ab, Eltern legen sie hinein. Beauftragt durch den Product Owner am 2026-12-28, direkt zur Umsetzung.

## 1 Wer sieht was

| Kind | Eltern |
|---|---|
| eigene Lieder und die für alle | alle Lieder, Filter je Kind |
| abspielen | dazu hochladen, umbenennen, zuordnen, löschen |

Ein Kind erfährt nie, für wen andere Lieder sind. Der Server filtert, nicht die Seite.

## 2 Wo

- **Seite „Meine Musik“** (`/music`): Plattenspieler, darunter oder daneben die Liste.
- **„Mein Tag“:** eine flache Zeile mit Bild, Titel und Abspielknopf. Ohne Lieder bleibt sie weg.
- **Kleine Leiste** über der unteren Leiste auf allen anderen Seiten. Nie dort, wo schon große Tasten stehen.
- **Menü:** Kinder ab Tablet, Eltern unter „Freizeit“, am Handy unter „Mehr“. Die untere Leiste am Handy bleibt, wie sie ist.

## 3 Verhalten

- Ein Tipp auf ein Lied spielt es, der nächste hält es an. Danach geht es in der Liste weiter, am Ende ist Ruhe.
- „Zurück“ springt nach drei Sekunden erst an den Anfang, dann zum vorigen Lied.
- „Immer wieder“ wiederholt ein Lied, bis man es ausschaltet.
- Die Musik läuft beim Blättern und bei gesperrtem Bildschirm weiter. In Spielen macht sie Pause, beim Abmelden oder Profilwechsel hört sie auf.
- Lieder ohne Bild bekommen ein Instrument auf farbigem Grund, immer dasselbe.
- Hochladen: erst „Für wen?“, dann Dateien. Alles Weitere läuft in der Ablage im Hintergrund.

## 4 Aussehen

- Die Platte ist in jedem Farbschema schwarz. Es dreht sich nur das Bild, Glanz und Schatten bleiben stehen.
- Der Tonarm liegt beim Spielen auf der Platte. Mit reduzierter Bewegung dreht sich nichts.
- Handy: kein Rahmen um den Plattenspieler, Lieder als Zeilen. Quer stehen die Tasten neben der Platte.
- Tasten mindestens 44 px, der Hauptknopf 78 px.

## 5 Bausteine

| Datei | Aufgabe |
|---|---|
| `musicPlayer.ts` | der Spieler, ohne React |
| `useMusicPlayer.ts` | der eine Spieler der App |
| `useMediaSession.ts` | Sperrbildschirm und Kopfhörer |
| `MusicWatch` | Pause im Spiel, Ruhe beim Abmelden |
| `RecordPlayer`, `SongProgress`, `SongCover` | Plattenspieler |
| `SongList` | Liste, für Eltern mit Stift |
| `MiniPlayer`, `KidMusicCard` | kleine Leiste und Karte auf „Mein Tag“ |
| `UploadTray`, `useUploadQueue` | gemeinsame Ablage mit dem Album |
