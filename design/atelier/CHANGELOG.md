# Änderungsprotokoll · Design-SPOT „Atelier“

Jede Änderung am SPOT (`design/atelier/`) steht hier, neueste oben. Umsetzende KIs lesen diese Datei vor jeder Phase.

## 2026-12-12 · Essensplan „Wochentisch“

- **Neu (freigegeben):** Essensplan-Seite, siehe `specs/09-essensplan.md`, `reference/13–14`, `mockups-source/essensplan.html` und `essensplan-mobile.html`.
- **Geändert:** `specs/02` §8 (Essensplan/Rezepte) verweist jetzt auf `specs/09`, `specs/06` Phase 6 Punkt 4 ebenso. `specs/09` hat Vorrang.
- Brand Guide: neuer Abschnitt „10 Essensplan“, Screens jetzt 11, Technik 12.

## 2026-12-11 · Referenzbilder als WebP

- **Geändert:** `reference/01–12` sind jetzt `.webp` statt `.png` (Qualität 92, optisch gleich, 24 MB → 3,6 MB). Inhalt unverändert. Verweise in `ansicht.html`, `README.md`, Master-Prompt und Specs sind angepasst.
- Eigene Skripte oder Visual-QA, die auf `reference/*.png` zeigen, bitte auf `.webp` umstellen.

## 2026-12-11 · SPOT im Repo

- **Neuer Ort:** Der SPOT liegt ab jetzt auf `master` unter `design/atelier/`. Eigene Kopien in Feature-Branches löschen.
- **Neu:** Login „Willkommen zuhause!“, siehe `specs/08-login.md`, `reference/08–12`, `mockups-source/login.html`, `START-NACHRICHT-LOGIN.md`.
- **Neu:** `ansicht.html` ist der Brand Guide (Logo, Farbe, Schrift, Formen, Bausteine, Icons, Bewegung, Ton, Login, Screens).
- **Geändert:** Alle Personennamen in Mockups und Referenzbildern sind Demo-Namen (Jonas, Miriam, Paul, Lina, Ida). Inhaltlich hat sich an den Screens nichts geändert.
- **Geändert:** In `specs/06` ist der Login aus Phase 6 herausgenommen, er wird separat nach `specs/08` gebaut.

## 2026-12-09 · v1.0

- Freigabe des Designs „Atelier“: Referenzen 01–07, Tokens, Specs 01–07, Assets, Tools.
