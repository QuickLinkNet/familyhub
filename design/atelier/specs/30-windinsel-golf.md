# Spec 30 · Windinsel Golf

3D-Golf für die Familie, allein oder online mit bis zu vier Geräten. Beauftragt durch den Product Owner am 2026-12-29: vollständig in den FamilyHub, direkt zur Umsetzung.

## 1 Wer darf spielen

| Kind | Eltern |
|---|---|
| gesperrte Kachel „Zum Verdienen“, bis ein Elternteil freischaltet | spielen sofort |
| danach wie alle anderen | schalten je Kind frei: Familie → Kind → Spielstände |

Was ein Kind dafür leisten muss, entscheiden die Eltern. Es gibt keinen Automatismus. Der Server prüft jede Runde.

## 1a Ausbau vom 2026-12-29

Beauftragt durch den Product Owner, direkt zur Umsetzung: Turbo und Profi-Schwung, drei Bahnen mit bewegten Hindernissen und „Nah ran“, dazu Helfer, Aufgaben, Münzen und Kleidung.

- **Turbo:** drei Felder, geladen durch gute Treffer. Ein Feld für Turbo, Tomahawk, Cobra oder Spike, zwei für Super-Turbo. Je stärker, desto kleiner die Trefferzone. Liegt die Fahne in Reichweite, bleibt das Ziel stehen.
- **Schwung:** 1× oder 3× tippen, jederzeit umschaltbar. Beide Arten spielen in derselben Runde zusammen.
- **Laden:** Es gibt nur Aussehen und kleine Helfer, keine stärkeren Figuren. Münzen gibt es nur fürs Spielen, nie für Geld.
- **Aufgaben:** drei am Tag, für die ganze Familie dieselben, dazu achtzehn Erfolge.

## 2 Ablauf

1. **Lobby:** „Wie letztes Mal“, „Neues Spiel“, „Online-Spiel eröffnen“, darunter offene Spiele, dann „Laden und Umkleide“ und „Aufgaben und Erfolge“. Vor dem Spiel wählt man Spielart und Bahn.
2. **Figur wählen**, allein vor dem Abschlag, online im Warteraum. Jede Figur gibt es je Runde einmal; wer zuerst wählt, bekommt sie.
3. **Bahn:** bildschirmfüllend, reihum, nach zehn Schlägen wird aufgehoben.
4. **Ergebnis:** allein Sterne und Rekord, online eine Rangliste, bei mehreren Bahnen mit Zwischenstand. Darunter die verdienten Münzen. „Nochmal“ startet, wer eröffnet hat.

Nie zwei Personen an einem Gerät. Lobby und Warteraum sind Bausteine für jedes weitere Online-Spiel.

## 3 Verhalten

- Verlassen mitten im Spiel fragt nach, aus der Lobby nicht.
- Ohne Netz bleibt der eigene Schlag erhalten und wird nachgereicht. Nach dem Neuladen heißt es in der Lobby „Weiterspielen“.
- Schläge der anderen zählen als Nutzung, damit der Wandmodus nicht dazwischenkommt.
- Rekord und Figur gehören zum Profil, die Lautstärke zum Gerät.

## 4 Aussehen

- Lobby, Warteraum und Figurenwahl im gewohnten Seitenkopf, flach und ohne Karte in der Karte.
- Die Bahn liegt über der Navigation, aber unter Dialogen. Farben der Anzeige stehen in `src/theme/golfTokens.css`.
- Die 3D-Technik und die Bahn lädt das Gerät erst beim Abschlag, danach liegen sie im Zwischenspeicher.
- Reduzierte Bewegung: kein Konfetti, keine springenden Sterne, kein Lichtblitz und kein Wackeln.

## 5 Show

- **Perfekter Treffer:** Zeitlupe, Lichtblitz, „Juhuu!“. Ab dem zweiten in Folge „Perfekt x2!“ und Bonus-Münzen, höchstens fünf je Treffer.
- **Spezialschlag:** Die Figur springt auf einem farbigen Band ins Bild, Knöpfe und Schilder verschwinden so lange. Ein Tippen auf das Bild ist nie nötig.
- **Einschlag:** Jeder Spezialschlag hat eine eigene Farbe für Band, Schweif und Welle.
- **Am Loch:** Zeitlupe und nahe Kamera, wenn der Ball knapp vorbeirollt oder fällt. Nach einem Hole-in-one eine Wiederholung mit Filmbalken, erst danach das Ergebnis.
- Namen, Rufe, Figuren und Bilder sind eigene.

## 6 Charakter

Beauftragt durch den Product Owner am 2026-12-29, direkt zur Umsetzung.

- **Caddie-Tierchen:** steht rechts neben dem Ball, nie auf der Linie zum Loch. Es gibt einen kurzen Tipp, wenn man selbst dran ist, und verstummt beim Schlag. Danach flitzt es zum Ball, im Wasser mit Schwimmring. Passt es nirgends hin, bleibt es weg.
- **Sprechblase:** höchstens zwei kurze Zeilen, nie außerhalb des Bilds und nie auf einem Knopf.
- **Schwünge und Siegerposen:** nur Aussehen, kein Vorteil. Das Einfache gehört allen, alles andere kostet Münzen.
- **Grüßen:** ein runder Knopf bei der Karte, fünf Gesichter, nur in der Online-Runde. Der Gruß erscheint am Bild der Person und über ihrer Figur und verschwindet nach zwei bis drei Sekunden.
- **Laden:** Regale brechen um statt zu wischen. Kleidung dreht sich, Schwünge und Posen werden nach vorn vorgeführt.

## 7 Können

Beauftragt durch den Product Owner am 2026-12-30, direkt zur Umsetzung.

- **Zielhilfe:** an, bis jemand sie ausschaltet. Mit Hilfe ist alles wie bisher. Ohne Hilfe zeigt der Bogen den Schlag bei Windstille, auf dem Grün rollt die Linie gerade und ohne Loch. Neben dem Ziel steht, wie weit es links oder rechts der Fahne liegt, beim Putten an der Fahne der Höhenunterschied.
- **Je Person:** Schalter vor der Runde und im Warteraum, dazu ein runder Knopf auf der Bahn. In einer Runde spielen beide Arten zusammen. Doppelte Münzen gibt es nur, wenn die ganze Bahn ohne Hilfe gespielt wurde.
- **Lernen:** Vor dem Schlag nennt das Tierchen nur die Richtung, danach das Maß, etwa „Der Wind schob 3,8 m nach rechts.“ Nach einem Abpraller schweigt es dazu.
- **Grün:** Helle Punkte laufen auf den Linien bergab, je steiler, desto schneller. In der Ferne blenden sie aus.
- **Kunststücke:** großer Ruf mit Münzbetrag, die Münzen fliegen vom Ball zum Bild der Person. Je Schlag zählt nur das größte Kunststück. Bei reduzierter Bewegung erscheint nur der Betrag.
- **Bestenliste:** je Bahn die wenigsten Schläge, dazu weitester Schlag und längster Putt. Bei Gleichstand steht vorn, wer ohne Zielhilfe gespielt hat, danach, wer zuerst da war. Eine leere Tafel lädt ein.
- **Hochformat:** Die runden Knöpfe stehen in zwei Spalten am linken Rand, damit Fahne und Schild frei bleiben.

## 8 Zielen

Beauftragt durch den Product Owner am 2026-12-31, direkt zur Umsetzung.

- **Richtung:** Wischen nach links oder rechts, irgendwo auf der Bahn. Langsam dreht es fein, schnell weit. Hoch und runter ändert nichts, ein Tipp auf die Bahn auch nicht.
- **Stärke:** nur über den Kraftbalken links und den Schläger. Ein anderer Schläger behält die Kraft und trägt weiter oder kürzer. Der Balken ist deshalb länger, und wer den Regler anfasst, verstellt ihn noch nicht.
- **Vorschlag:** Jeder Schlag beginnt passend eingestellt. „Sicher“ und „Mutig“ stellen mit einem Tipp alles ein.
- **Grün:** dieselbe Bedienung.
- **Hinweis:** Wer auf die Bahn tippt, statt zu wischen, hört vom Tierchen, wie es geht.
