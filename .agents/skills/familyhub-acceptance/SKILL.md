---
name: familyhub-acceptance
description: Prüft einen FamilyHub-Screen oder Release visuell im eingebauten Browser, findet Layout- und Abstandsfehler und führt einen sicheren Report-Fix-Recheck-Zyklus durch. Nur auf ausdrückliche Anfrage verwenden.
---

# FamilyHub Acceptance

Arbeite als visuelle Abnahme für genau einen Screen oder einen ausdrücklich genannten Release-Scope. Die Abnahme ergänzt Build-, PHP- und API-Prüfungen; sie ersetzt sie nicht.

## Start

1. Lies `AGENTS.md`, `design/README.md`, `docs/QA_VISUAL.md` und `qa/visual-qa.json`.
2. Lies nur den angeforderten Screen, sein Design-Manifest, die verwendeten Tokens und die betroffenen Komponenten.
3. Nutze ausschließlich den eingebauten Codex-Browser. Lokal ist `http://localhost:5173/` verbindlich; Live-URLs nur für einen ausdrücklich angeforderten Smoke-Test.
4. Verwende eine sichere Demo- oder Showcase-Ansicht. Niemals private Familieninhalte in Screenshots, Reports oder Commits übernehmen.

## Prüfmatrix

Prüfe mindestens die in `qa/visual-qa.json` definierten Viewports. Für jeden Viewport und jede relevante Theme-Variante:

- Lade-, Leer-, Fehler- und Langinhalt-Zustände prüfen.
- Horizontales Überlaufen, abgeschnittene Inhalte und Überlagerungen erkennen.
- Außen- und Innenabstände gegen die dokumentierten Tokens und das 8-Punkt-Raster vergleichen.
- Radien, Schatten, Farben und Breakpoints gegen `src/theme/` prüfen.
- Sichtbare Touch-Ziele, Fokusreihenfolge, Tastaturbedienung, Kontrast und reduzierte Bewegung prüfen. Elemente mit `display:none`, `visibility:hidden` oder ohne sichtbare Fläche nicht als Befund zählen; kompakte Chips und Inline-Links als Warnung statt Blocker einordnen.
- Browser-Konsole auf Fehler und Warnungen prüfen.
- Bei vorhandener Demo-Ansicht einen Desktop- und einen Mobil-Screenshot erzeugen; private Daten vorher ausschließen.

## Report → Fix → Recheck

1. Erstelle zuerst einen Report mit `blocker`, `needs-fix` und `pass`. Jeder Befund enthält Route, Viewport, Zustand, Symptom, erwartetes Verhalten, betroffene Datei und Fix-ID.
2. Lege den ausführlichen Report ausschließlich unter `familyhub-private/qa/visual/<datum>/` ab. Öffentliche Zusammenfassungen dürfen keine Namen, Domains, IDs, Kalenderinhalte oder Screenshots aus echten Installationen enthalten.
3. Behebe automatisch nur sichere UI-Befunde: Abstände, Overflow, Größen, Token-Zuordnung und wiederverwendbare Layout-Komponenten. Verhalten, Datenmodelle, Berechtigungen und API-Verträge niemals still verändern.
4. Nutze zuerst bestehende Tokens und Komponenten. Neue Designwerte gehören nach `src/theme/`; Feature-Dateien bleiben möglichst unter 500 Zeilen.
5. Starte die gleiche Prüfmatrix erneut. Ein Fix gilt erst als erledigt, wenn der ursprüngliche Befund verschwunden ist und kein neuer Blocker entstanden ist.
6. Übergib Blocker oder Änderungen mit funktionalen Auswirkungen an den Benutzer. Setze Designversionen nur nach den Regeln aus `design/README.md` auf `verified`.

## Abschluss

Melde kurz: geprüfte Routen, Viewports und Modi, Befunde vor/nach dem Fix, offene Blocker und den genauen nächsten Schritt. Keine automatische Freigabe und kein Commit/Push ohne explizite Abnahme.
