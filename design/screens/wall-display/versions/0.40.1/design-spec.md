# Designspezifikation

## Geometrie

- zentrale Skala: `xs 6`, `sm 10`, `md 14`, `lg 18`, `xl 22`, `pill 999` Pixel
- Karten verwenden `lg`, Dialoge und prominente Hero-Flächen höchstens `xl`
- der Wandkopf verwendet auf kleinen Ansichten `lg` und ab Desktopbreite `xl`
- Chips, Avatare, Statuspunkte und ausdrücklich kreisförmige Bedienelemente behalten `pill`

## Umsetzung

- Radien stammen ausschließlich aus `theme.familyHub.radius`
- die MUI-Shape-Basis entspricht `xs`, damit bestehende numerische `sx`-Multiplikatoren kompakt bleiben
- keine Änderung an Layout, Daten, Berechtigungen, Touch-Zielen oder Farbsystem
- keine neue Abhängigkeit
- öffentliche Aufnahmen verwenden ausschließlich den lokalen Entwicklungs-Showcase mit fiktiven Daten
