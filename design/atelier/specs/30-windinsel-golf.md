# Spec 30 · Windinsel Golf

3D-Golf für die Familie, allein oder online mit bis zu vier Geräten. Beauftragt durch den Product Owner am 2026-12-29: vollständig in den FamilyHub, direkt zur Umsetzung.

## 1 Wer darf spielen

| Kind | Eltern |
|---|---|
| gesperrte Kachel „Zum Verdienen“, bis ein Elternteil freischaltet | spielen sofort |
| danach wie alle anderen | schalten je Kind frei: Familie → Kind → Spielstände |

Was ein Kind dafür leisten muss, entscheiden die Eltern. Es gibt keinen Automatismus. Der Server prüft jede Runde.

## 2 Ablauf

1. **Lobby:** „Wie letztes Mal“, „Neues Spiel“, „Online-Spiel eröffnen“, darunter offene Spiele.
2. **Figur wählen**, allein vor dem Abschlag, online im Warteraum. Jede Figur gibt es je Runde einmal; wer zuerst wählt, bekommt sie.
3. **Bahn:** bildschirmfüllend, reihum, nach zehn Schlägen wird aufgehoben.
4. **Ergebnis:** allein Sterne und Rekord, online eine Rangliste. „Nochmal“ startet, wer eröffnet hat.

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
- Reduzierte Bewegung: kein Konfetti, keine springenden Sterne.
