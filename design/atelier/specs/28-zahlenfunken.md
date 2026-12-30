# Spec 28 · Zahlenfunken

Das klassische Zettelspiel mit Zahlenpaaren, im Funkenwald. Freigabe durch den Product Owner am 2026-12-28, direkt zur Umsetzung.

## 1 Regeln

- **Paar:** zwei gleiche Zahlen oder zwei, die zusammen 10 ergeben. Es wird durchgestrichen und bleibt blass stehen.
- **Verbindung:** waagerecht, senkrecht, schräg oder vom Ende einer Reihe zum Anfang der nächsten. Dazwischen darf nur Durchgestrichenes liegen.
- **Leere Reihe:** verschwindet, alles darunter rückt auf.
- **Plus:** schreibt alle übrigen Zahlen noch einmal unten an, fünfmal pro Runde. Bei mehr als 90 Zahlen wartet es, solange noch ein Paar da ist.
- **Punkte:** nah 1, weit 4, leere Reihe 10, leeres Feld 150.
- **Ende:** leeres Feld führt zur nächsten Runde, Punkte bleiben, Hilfen füllen sich auf. Ohne Paar und ohne Plus ist Schluss.
- Jedes neue Feld geht ohne Plus auf (`makeBoard` lost erst den Durchlauf, dann die Zahlen).

| Feld | Spalten × Reihen | Zahlen |
|---|---|---|
| Klein | 5 × 4 | 1 bis 5, dadurch nur gleiche Paare, mit Zählpunkten |
| Mittel | 7 × 4 | 1 bis 9 |
| Groß | 9 × 4 | 1 bis 9 |

## 2 Aufbau

- Die Seite füllt genau den Bildschirm. Nur das Zahlenfeld läuft, die Knöpfe bleiben immer am selben Platz.
- Oben Runde, Punkte, Rekord. Unten Zurück, Tipp (5), Plus (5), Regeln, Spielfeld.
- Eine Zeile unter dem Feld hilft weiter („Such eine 3 oder eine 7.“).
- Handy quer: Knöpfe rechts neben dem Feld.
- Gespielt wird mit zwei Tipps, nicht mit Ziehen: Ziehen rollt das Feld.
- Passen zwei Zahlen nicht, wackeln sie kurz und die zweite ist neu gewählt.
- Die ersten beiden Paare macht eine Hand vor. Zu zweit wechselt die Person nach jedem Treffer.

## 3 Bausteine

| Datei | Aufgabe |
|---|---|
| `numberMatch.ts` | Regeln, Felder und Spielstand, ohne React |
| `useNumberGame.ts` | Züge, Auswahl, Tipp, Zurück |
| `NumberFunPage` | Auswahl der Spielart und gemeinsames Speichern mit Spec 32 |
| `NumberPaper` | das Zettelspiel selbst |
| `NumberBoard` | Zahlenfeld, auch als Bild in den Regeln |
| `NumberSizes` | Auswahl der drei Felder |
| `NumberGuide` | fünf Regeln mit Beispiel, im gemeinsamen Fenster `ArcadeGuide` |
| `ArcadeDialog` | gemeinsames Fenster mit der Wolkenwerft |
