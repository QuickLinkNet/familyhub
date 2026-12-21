# Spielgrafiken und Sprachausgabe

Die freigegebenen Screens stehen in diesem Design-Handoff. Aus ihnen wurden mit der integrierten ImageGen-Bildgenerierung die eigenständigen Spielgrafiken abgeleitet. Die WebP-Dateien liegen unter `public/games/safari/`.

| Datei | Bildgenerierungsauftrag |
| --- | --- |
| map.webp | Freigegebene Safari-Karte mit sechs Orten, ohne HUD, Sternsymbole, Schlösser und statischen Kito, sodass alle Zustände dynamisch dargestellt werden. |
| monkeys.webp | Freigegebener Affenwald mit drei Äffchen auf Stümpfen und offenen Händen, ohne Bananen, Pfeile und HUD. |
| river.webp | Schildkröten an den Ufern, breiter flacher Fluss mit Platz für bewegliche Trittsteine. |
| meadow.webp | Kito auf einer Blumenwiese mit drei freien runden Beeten und freier Spielfläche. |
| zebra.webp | Zebras an einem Tor, sonniger Safari-Pfad mit Platz für eine Musterreihe. |
| elephant.webp | Zwei Elefanten am Wasserloch, breiter freier sandiger Vordergrund. |
| cave.webp | Freundliche Kristallgrotte mit violetten Kristallen am Rand, freie helle Spielfläche. |
| finale.webp | Feiernde Safaritiere beim magisch erleuchteten Sternenbaum in der Abenddämmerung. |
| kito.png | Freigestellter Kito mit blaugrauer Haut, grüner Halsschleife und kleinem Rucksack. |
| Weitere Sprites | Freigestellte Banane, Stein, rote/gelbe/blaue/lila Blumen, Blatt- und Zebramuster, Wassertropfen, Eimer, Kristall und goldener Stern. |

Alle Motive folgen der handgefertigten, warmen 2.5D-Illustrationsästhetik der freigegebenen Referenzen. Steuerelemente, Aufgabenobjekte, Spielstände und Animationen werden im Frontend unabhängig von den Kulissen dargestellt.

Kito spricht mit einer auf dem Gerät verfügbaren deutschen Stimme. Als lokal mitgelieferte Alternative werden die in `voiceLines.json` hinterlegten öffentlichen, allgemeinen Spieltexte mit eSpeak NG erzeugt und als MP3 ausgeliefert. Das reproduzierbare Generierungsskript ist `scripts/generate-safari-voice.mjs`.
