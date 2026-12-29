# ⛳ Windinsel Golf

Eine 3D-Bahn über die Bucht: zielen, den Zeiger in der Mitte treffen, einlochen. Allein oder zu zweit bis zu viert, jeder am eigenen Gerät.

## Aufbau

| Ordner | Aufgabe |
|---|---|
| `model/` | Reine Regeln ohne Bild: Boden, Flug, Putt, Tipps (`caddie`), Runde, Rangliste. Alle Tests laufen hier. |
| `world/` | Landschaft, Wasser, Himmel, Licht. `baked/` ist die vorgerechnete Bahn. |
| `golfer/` | Figuren aus Formen gebaut, dazu die kleinen Porträts für Auswahl und Rangliste. |
| `fx/`, `sound/` | Ball, Flugbahn, Funken. Töne und Musik entstehen im Gerät, es gibt keine Tondateien. |
| `hud/` | Anzeige und Bedienung über dem Bild. |
| `play/` | Der Ablauf (`match.ts`), Kamera, Hilfslinien. Fragt einen `Referee`, wer dran ist. |
| `modes/`, `online/` | Allein (`SoloReferee`) und online (`OnlineReferee`). |
| `components/` | React: `CourseView` hängt die Bahn ein, dazu Figurenwahl, Sterne, Rangliste. |
| `golfSave.ts` | Rekord und Figur im Spielstand des Profils. |

Lobby, Warteraum und Raum-Abfrage liegen in `../online/` und gelten für jedes Online-Spiel. Farben der Anzeige: `src/theme/golfTokens.css`.

## Online

- Der Server (`api/services/GolfRules.php`) hält Reihenfolge, Wind, Balllagen und Schlagzahl. Reihum, nach 10 Schlägen wird aufgehoben.
- Geschlagen wird am eigenen Gerät. Es schickt Schlag und Ergebnis, die anderen spielen denselben Schlag nach und enden genau dort.
- Der Server prüft Reihenfolge, Zählung und Grenzen der Bahn, rechnet den Flug aber nicht nach. Für die Familie reicht das.
- Fällt das Netz aus, wird der Schlag nachgereicht. Nach dem Neuladen geht es über „Weiterspielen“ an derselben Stelle weiter.

## Zum Verdienen

Die Liste in `../access/earnedGames.ts` sperrt das Spiel für Kinder, bis Eltern es unter **Familie → Kind → Spielstände** freischalten. Der Server prüft dasselbe (`api/services/GameAccessService.php`).

## Bahn ändern

Wer `model/course.ts` oder `model/noise.ts` ändert, rechnet die Bahn neu: `npm run golf:bake`. `npm run test:golf` schlägt an, wenn das vergessen wurde.
