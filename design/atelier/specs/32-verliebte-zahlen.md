# Spec 32 · Verliebte Zahlen

Zweite Spielart in Zahlenfunken. Freigabe durch den Product Owner am 2026-12-30. Bild: `reference/99-verliebte-zahlen-mobile.webp`, Quelle: `mockups-source/verliebte-zahlen.html`.

## 1 Regeln

- **Zielzahl:** vorher aussuchen, 5 bis 10. Auf dem Feld liegen die Zahlen von 1 bis eins unter dem Ziel.
- **Paar:** zwei Zahlen, die zusammen genau das Ziel ergeben. Bei der 6 sind das 1 und 5, 2 und 4, 3 und 3.
- **Nachbarn:** nur direkt nebeneinander oder direkt übereinander, nicht schräg.
- **Auflösen:** Das Paar verschwindet, alles darüber rutscht nach unten. Eine leere Spalte schließt sich.
- **Ziel der Runde:** das ganze Feld leer räumen. Von oben kommt nichts nach.
- **Nichts passt mehr:** Die übrigen Zahlen werden nach kurzer Pause von selbst neu gemischt. „Zurück“ führt danach vor das letzte Paar, dann zählt das Mischen nicht. Verlieren kann man nicht.
- **Herzen:** drei ohne Mischen und ohne Tipp, zwei mit einer Hilfe, sonst eins. Das beste Ergebnis bleibt je Zielzahl und Feldgröße stehen.

| Feld | Größe | Paare | Kachel am Handy (390 px) |
|---|---|---|---|
| Klein | 6 × 6 | 18 | rund 55 px |
| Mittel | 8 × 8 | 32 | rund 41 px |
| Groß | 10 × 10 | 50 | rund 33 px, besser am Tablet |

## 2 Warum es immer aufgeht

- Das Feld entsteht rückwärts: Erst wird ein ganzer Durchlauf gelost, dann kommen die Zahlen dazu. Eine Lösung ohne Mischen gibt es also immer.
- Jeder Zug nimmt ein vollständiges Paar heraus. Übrig bleiben deshalb nur Zahlen mit Partner, und das Mischen legt sie nach demselben Verfahren neu.
- Probe mit 2.700 Runden und zufälligen Zügen, alle Ziele von 5 bis 10 auf allen drei Feldern: Jede ging auf. Wer blind tippt, braucht rund einmal Mischen, höchstens dreimal.

## 3 Aufbau

- Startseite von Zahlenfunken: oben „Zettelspiel“ oder „Verliebte Zahlen“, darunter Zielzahl und Größe.
- Im Spiel steht die Zielzahl groß im Herz, daneben die Zahl der übrigen Paare.
- Die Leiste unter dem Feld zeigt alle verliebten Paare des Ziels. Wer eine Zahl antippt, sieht das passende Paar leuchten.
- Unten Zurück, Tipp, Mischen, Regeln, Spielfeld. Leuchtet schon ein Paar, ist der Tipp gesperrt.
- Der Satz unter dem Feld sagt auch, warum etwas nicht passt: falsche Summe oder keine Nachbarn.
- Beim ersten Spiel leuchten die ersten beiden Paare von selbst.
- Handy quer: Ziel und Hilfe links, Feld in der Mitte, Knöpfe rechts.
- „Zu zweit“ gibt es hier nicht: Mehrere spielen bei FamilyHub an eigenen Geräten.
- Das Zettelspiel behält Regeln, Spielstände und Rekorde.
- Zuerst sehen nur Erwachsene die neue Spielart. Für Kinder wird sie erst auf Ansage freigegeben.

## 4 Bausteine

| Datei | Aufgabe |
|---|---|
| `loveNumbers.ts` | Regeln, Felder, Mischen und Spielstand, ohne React |
| `useLoveGame.ts` | Züge, Auswahl, Tipp, Zurück, Mischen |
| `LoveGame`, `LoveBoard`, `LoveCouples` | Spielseite, Feld mit rutschenden Kacheln, Paare und Herzen |
| `LoveStart`, `LoveGuide` | Auswahl von Ziel und Größe, vier Regeln mit Beispiel |
| `ArcadeShell`, `ArcadeGuide`, `GameSaveGate`, Kacheln aus `numbers.css` | gemeinsam mit dem Zettelspiel |

Der Spielstand liegt mit im Stand von `zahlenfunken`. Die Herzen stehen bei den Rekorden, damit sie beim Zusammenlegen zweier Geräte nur wachsen. Dafür erlaubt der Server jetzt 40 statt 10 Rekorde je Spiel, die Datenbank bleibt unverändert.
