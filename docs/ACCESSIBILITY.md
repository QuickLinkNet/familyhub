# Barrierefreiheit

FamilyHub soll von Erwachsenen und Kindern mit Tastatur, Touchbedienung, Vergrößerung und assistiven Technologien zuverlässig nutzbar sein. Barrierefreiheit wird als fortlaufende Produkteigenschaft behandelt, nicht als einmalige Zertifizierung.

## Aktuell umgesetzt

- Sprunglink zum Hauptinhalt auf allen Routen
- semantische Landmarks für Header, Hauptinhalt und Navigation
- genau eine visuelle Hauptüberschrift pro regulärer Fachseite
- zugängliche Namen für reine Icon-Schaltflächen
- Kennzeichnung der aktuellen Navigation mit `aria-current="page"`
- Seitentitel, höfliche Seitenwechsel-Ansage und Fokusübergabe nach SPA-Navigation
- mindestens 48 × 48 Pixel große zentrale Touch-Ziele
- systemweiter, kontrastreicher `:focus-visible`-Ring
- Respektieren von `prefers-reduced-motion`
- bedienbare Dialoge und Formulare auf Basis der zugänglichen MUI-Komponenten

## Geprüfte Kontraste

Die zentralen semantischen Theme-Tokens wurden für Light-, Dark- und Nachtmodus rechnerisch geprüft. Regulärer Primär- und Sekundärtext, primäre Schaltflächen sowie Statusfarben erreichen auf den vorgesehenen Flächen mindestens das WCAG-AA-Verhältnis von 4,5:1. Neue Feature-Komponenten dürfen deshalb keine eigenen Text- oder Flächenfarben einführen, sondern verwenden die Tokens aus `src/theme/`.

## Tastaturabnahme

1. Mit `Tab` erscheint zuerst „Zum Hauptinhalt springen“.
2. Der Sprunglink versetzt den Fokus in den Hauptinhalt.
3. Alle interaktiven Elemente sind in sinnvoller Reihenfolge erreichbar und zeigen einen sichtbaren Fokus.
4. `Enter` und `Leertaste` aktivieren Schaltflächen; `Escape` schließt Menüs und Dialoge.
5. Nach einem Seitenwechsel wird der neue Hauptinhalt fokussiert und sein Titel angekündigt.
6. Es entsteht keine Tastaturfalle.

## Noch ausstehend

Vor dem Status „vollständig abgenommen“ folgen manuelle Durchläufe mit NVDA oder VoiceOver auf den Kernwegen Anmeldung, Dashboard, Kalender, Aufgaben und Administration. Dabei werden zusätzlich Zoom bei 200 Prozent, Fehlermeldungen, Dialogfokus und dynamische Statusänderungen mit echten assistiven Technologien geprüft.

Gefundene Barrieren bitte als GitHub-Issue mit Route, Browser, assistiver Technologie und konkreten Reproduktionsschritten melden. Keine privaten Familien- oder Zugangsdaten anhängen.
