# Spec 31 · Anrufe

Anrufen von App zu App mit Ton und Bild. Beauftragt durch den Product Owner am 2026-12-30, direkt zur Umsetzung.

## 1 Wer ruft wen an

| Kind | Erwachsene |
|---|---|
| sieht Mama und Papa als große Bilder auf „Mein Tag“ | sehen alle unter „Anrufen“, dazu ein Knopf auf der Familienseite |
| ruft nur Erwachsene an | rufen alle an, auch die Tablets der Kinder |
| sieht den Rufnamen, etwa „Mama“ | sehen den Vornamen, pflegen Bild und Rufname |

Ohne Bild steht der Buchstabe der Person in ihrer Farbe. Das reicht zum Losgehen.

## 2 Ablauf

1. **Antippen:** Mikrofon und Kamera gehen an. Es klingelt an allen Geräten der Person, auf denen die App offen ist.
2. **Klingeln:** zwei große Tasten, Auflegen links und Annehmen rechts, dazwischen klein die Kamera. Wer zuerst rangeht, hat das Gespräch, die anderen Geräte verstummen.
3. **Sprechen:** Bild der anderen Person über die ganze Fläche, das eigene klein in der Ecke. Ohne Kamera steht dort das Bild der Person.
4. **Danach:** „Tschüss!“ verschwindet von selbst. Ging niemand ran, sehen Kinder gleich den anderen Erwachsenen.

Nach 45 Sekunden hört das Klingeln auf. Verpasste Anrufe stehen unter „Zuletzt“, ein Tipp ruft zurück.

## 3 App geschlossen

- Das Handy bekommt eine Nachricht, solange es klingelt bis zu dreimal. Ein Tipp öffnet die App, dort nimmt man an.
- Danach steht „Verpasster Anruf“. In der Ruhezeit bleibt das Handy still.
- Ein echtes Telefonklingeln kann eine Web-App nicht. Die Anrufe sind deshalb nichts für den Notfall.

## 4 Verbindung

- Ton und Bild laufen verschlüsselt direkt zwischen den Geräten, ohne fremden Dienst. Der Server vermittelt nur den Anfang.
- Beide Geräte müssen im selben WLAN sein. Finden sie sich nicht, sagt der Bildschirm genau das.
- Schließt jemand die App oder meldet sich ab, ist auch drüben sofort Schluss.
- Netzadressen löscht der Server beim Auflegen, die Anrufliste nach 30 Tagen.

## 5 Verhalten

- Der Anruf liegt über jeder Seite, auch über Spiel und Wandmodus. Beim Blättern läuft er weiter.
- Musik hält an, der Bildschirm bleibt an.
- „Kamera aus“ schaltet die Kamera wirklich ab. Das Gerät merkt sich die Wahl.
- Ist das Mikrofon gesperrt, stehen dort die Schritte für genau dieses Gerät.

## 6 Aussehen

- In jedem Farbschema dunkel, eingefärbt mit der Farbe der Person. Werte in `src/theme/callTokens.css`.
- Status in Handschrift. Schallwellen um das Bild, solange es klingelt. Bei reduzierter Bewegung stehen sie still.
- Ein Querbild auf dem hochkanten Handy füllt nicht die ganze Höhe, damit das Gesicht im Bild bleibt.
