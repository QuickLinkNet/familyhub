# ⛳ Windinsel Golf

Drei 3D-Bahnen am Meer: zielen, den Zeiger in der Mitte treffen, einlochen. Allein oder zu zweit bis zu viert, jeder am eigenen Gerät. Gespielt wird die ganze Bahn oder „Nah ran“ mit einem Ball.

## Aufbau

| Ordner | Aufgabe |
|---|---|
| `model/` | Reine Regeln ohne Bild: Boden, Flug, Putt, Turbo (`boost`), Helfer (`items`), bewegte Hindernisse (`movers`), Wischen (`steer`), Zielvorschläge (`caddie`), Kunststücke (`feats`), Sprüche des Tierchens (`tips`), Runde, Rangliste. Alle Tests laufen hier. |
| `model/holes/` | Je Bahn eine Datei nur mit Daten: Küste, Weg, Grün, Bunker, Hindernisse. |
| `world/` | Landschaft, Wasser, Himmel, Licht. `baked/` sind die vorgerechneten Bahnen. |
| `golfer/` | Figuren und Tierchen aus Formen gebaut, ihre Schwünge und Siegerposen, dazu Porträts, alles aus dem Laden (`wardrobe.ts`) und Anprobe (`preview.ts`). |
| `fx/`, `sound/` | Ball, Flugbahn, Funken. Töne und Musik entstehen im Gerät, es gibt keine Tondateien. |
| `hud/` | Anzeige und Bedienung über dem Bild. |
| `play/` | Der Ablauf (`match.ts`), Schwungleiste (`meter.ts`), Kamera, Hilfslinien, Auftritte (`show.ts`), Figuren (`actors.ts`), Tierchen (`companion.ts`) und Sprechblasen (`banter.ts`). Fragt einen `Referee`, wer dran ist. |
| `modes/`, `online/` | Allein (`SoloReferee`) und online (`OnlineReferee`). |
| `career/` | Münzen, Beutel und Kleidung. Meldungen liegen erst im Gerät und gehen zum Server, sobald Netz da ist. |
| `components/` | React: `CourseView` hängt die Bahn ein, dazu Bahn- und Figurenwahl, Laden, Aufgaben, Bestenliste, Sterne, Rangliste. |
| `golfSave.ts` | Rekord je Bahn, Figur und Zielhilfe im Spielstand des Profils. |

Lobby, Warteraum und Raum-Abfrage liegen in `../online/` und gelten für jedes Online-Spiel. Farben der Anzeige: `src/theme/golfTokens.css`.

## Zielen

- Richtung und Stärke sind getrennt. Wischen auf der Bahn ruft nur `turn()`, Kraftbalken und Schläger rufen nur `setPower()` und `nextClub()`. Hoch und runter wischen ändert nichts.
- Wie weit ein Wisch dreht, steht in `model/steer.ts`: langsam ganz fein, schnell quer über die Bahn, auf dem Grün etwas mehr.
- `aimAt()` stellt alles auf einmal ein. Das nutzen der Vorschlag zu Beginn jedes Schlags und die Schilder „Sicher“ und „Mutig“.
- Bei Kurven und Seitendrall dreht `ShotState` nach, damit mehr oder weniger Kraft das Ziel nicht zur Seite schiebt. Der Profi-Schwung nimmt `pull()`: dort wird nichts zurechtgerückt.

## Online

- Der Server (`api/services/GolfRules.php`) hält Reihenfolge, Wind, Balllagen und Schlagzahl. Reihum, nach 10 Schlägen wird aufgehoben.
- Geschlagen wird am eigenen Gerät. Es schickt Schlag und Ergebnis, die anderen spielen denselben Schlag nach und enden genau dort.
- Der Server prüft Reihenfolge, Zählung und Grenzen der Bahn, rechnet den Flug aber nicht nach. Für die Familie reicht das.
- Fällt das Netz aus, wird der Schlag nachgereicht. Nach dem Neuladen geht es über „Weiterspielen“ an derselben Stelle weiter.

## Bewegte Hindernisse

Mühlenflügel und Ballons hängen allein von einer Uhr ab. Jeder Schlag trägt seine Zeit mit, deshalb prallt der Ball beim Nachspielen auf jedem Gerät an derselben Stelle ab.

## Turbo, Helfer, Münzen

- Turbo und Spezialschläge stehen in `model/boost.ts`, Helfer in `model/items.ts`. Beide ändern nur Zahlen des Schlags, den Flug rechnet immer `model/flight.ts`.
- Preise und Aufgaben stehen auf dem Server: `api/services/GolfCatalog.php` und `GolfTasks.php`. Namen und Aussehen stehen in `golfer/wardrobe.ts`. `npm run test:golf` vergleicht beide Seiten.

## Die Show

- `play/show.ts` führt Auftritt, Lichtblitz, Zeitlupe und Wiederholung. Gezeichnet wird das in `hud/fanfare.ts`, Schweif und Einschlag je Schlag stehen in `play/impact.ts`.
- Zeitlupe (`play/tempo.ts`) verlangsamt Ball und Hindernisse zusammen. Der Flug steht vorher fest, deshalb endet der Ball auf jedem Gerät an derselben Stelle.
- Die Perfekt-Serie (`play/streaks.ts`) rechnet jedes Gerät aus den Schlägen selbst aus. Wie viele Münzen sie höchstens bringt, begrenzt der Server.

Ein neuer Spezialschlag braucht einen Eintrag in `model/boost.ts`, einen Stil in `play/impact.ts`, Farben in `golfTokens.css` und den Namen in `api/services/GolfRules.php`.

## Ohne Zielhilfe

- `ShotState` und `PuttState` kennen zwei Rechnungen: Die Vorschau sieht ohne Hilfe weder Wind noch Gefälle, `hit()` rechnet immer mit beidem. So bleibt der Flug auf jedem Gerät gleich, egal wer mit Hilfe spielt.
- `drift()` sagt, wie weit der Ball von der Vorschau abweicht. Daraus macht `model/tips.ts` den Hinweis nach dem Schlag.
- Die laufenden Punkte auf dem Grün zeichnet der Boden-Shader (`world/terrain.ts`) aus der Höhe des Rasens.

## Kunststücke und Bestenliste

- `model/feats.ts` erkennt sie am fertigen Flug, der Server zahlt sie aus. Namen und Münzen stehen auch in `api/services/GolfFeats.php`, `npm run test:golf` vergleicht beide Seiten.
- Die Bestenliste führt `api/services/GolfBoardService.php`: je Person ein Bestwert je Tafel. Sie zählt ab Version 0.60.0, ältere Runden stehen nicht darin.

## Tierchen, Schwünge, Siegerposen

- Alles davon ist nur Aussehen. Ein Schwung (`golfer/swings.ts`) darf anders ausholen und ausschwingen, trifft den Ball aber immer zur selben Zeit. Sonst liefe die Runde nicht auf jedem Gerät gleich.
- Eine Siegerpose (`golfer/joys.ts`) braucht eine erste Haltung und, wenn sie tanzt, weitere. Der Schläger bleibt immer in der Hand, weil alle Haltungen dieselben Formen haben müssen.
- Ein Tierchen (`golfer/pets.ts`) ist eine Form mit Armen, Augen, Mund und Füßen. Wie es hüpft, trauert und schwimmt, steht für alle in `golfer/movingPet.ts`.
- Was es sagt, steht in `model/tips.ts`: vor dem Schlag ein Tipp zur Lage, danach ein Kommentar. Tipps gibt es nur, wenn man selbst dran ist.

Etwas Neues braucht seine Bewegung oder Form, einen Eintrag in `golfer/wardrobe.ts` und den Preis in `api/services/GolfCatalog.php`.

## Grüßen

Fünf feste Bilder (`model/emotes.ts`), keine eigenen Texte. Der Server merkt sich die letzten acht Grüße einer Runde, jedes Gerät zeigt neue genau einmal. Geht ein Gruß verloren, passiert nichts.

## Zum Verdienen

Die Liste in `../access/earnedGames.ts` sperrt das Spiel für Kinder, bis Eltern es unter **Familie → Kind → Spielstände** freischalten. Der Server prüft dasselbe (`api/services/GameAccessService.php`).

## Bahn ändern

Eine Bahn neu rechnen: `npm run golf:bake -- riesenmuehle`, ohne Namen alle. `npm run test:golf` schlägt an, wenn das nach einer Änderung an `model/holes/`, `model/hole.ts` oder `model/noise.ts` vergessen wurde.

Neue Bahn: Datei in `model/holes/` anlegen und in `index.ts` eintragen, rechnen, Bild nach `assets/bahn-<name>.webp` legen. Die Zeilen für `api/services/GolfHoles.php` druckt `node --experimental-strip-types scripts/golfServerLines.mjs`.
