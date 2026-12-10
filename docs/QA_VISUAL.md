# Visuelle Abnahme

FamilyHub nutzt einen wiederverwendbaren Acceptance-Agenten: `$familyhub-acceptance`. Er arbeitet nach dem Muster **Report → Fix → Recheck** und ergänzt die technische CI-Prüfung.

Beispiel: `Use $familyhub-acceptance for the dashboard`. Geschützte Screens werden nur mit einer bereits angemeldeten, sicheren Demo-Ansicht geprüft; der Agent übernimmt keine Anmeldung und erzeugt keine Familiendaten.

## Was geprüft wird

Die öffentliche Prüfmatrix liegt in [`qa/visual-qa.json`](../qa/visual-qa.json). Sie deckt mobile, Tablet- und Desktop-Breiten sowie Light-, Dark- und Nachtmodus ab. Der Agent prüft pro Screen unter anderem:

- Overflow, abgeschnittene Inhalte und Überlagerungen,
- Abstände auf Basis des 8-Punkt-Rasters und der Theme-Tokens,
- Touch-Ziele, Fokus, Tastaturbedienung und reduzierte Bewegung,
- Lade-, Leer-, Fehler- und Langinhalt-Zustände,
- Browser-Konsole und sichtbare Layout-Regressions.

Unsichtbare responsive Varianten werden nicht als zu kleine Controls gewertet. Kompakte Chips und Inline-Links werden als Warnung dokumentiert; primäre sichtbare Aktionen müssen auf Touch-Breiten mindestens 44 × 44 CSS-Pixel erreichen.

## Sicherer Ablauf

1. Der Agent nutzt den eingebauten Codex-Browser und eine Showcase- oder Demo-Ansicht.
2. Der ausführliche Report wird nur im privaten Schwesterverzeichnis `familyhub-private/qa/visual/<datum>/` gespeichert.
3. Private Namen, IDs, Kalenderdaten, Domains und echte Screenshots dürfen niemals in das öffentliche Repository gelangen.
4. Sichere Layout-Befunde (Spacing, Overflow, Token-Zuordnung) dürfen direkt in einem kleinen Slice behoben werden.
5. Funktions-, Daten- oder Berechtigungsänderungen werden als Blocker gemeldet und benötigen eine separate Freigabe.
6. Nach jedem Fix läuft exakt dieselbe Prüfmatrix erneut. Erst danach gilt der Befund als erledigt.

## Freigabe

Der Agent darf keine Designversion automatisch freigeben und keinen Commit oder Push auslösen. Nach einem grünen Recheck folgt die menschliche Sichtprüfung; erst danach darf der normale Release-Workflow committen und deployen.
