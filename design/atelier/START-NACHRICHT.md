Hallo! Du setzt in diesem Repo (FamilyHub) das neue Standard-Design „Atelier“ um.

**Single Point of Truth (SPOT):** `design/atelier/` auf `master`. Einstieg ist `design/atelier/ansicht.html` (im Browser öffnen), dein verbindlicher Auftrag steht in `design/atelier/00-MASTER-PROMPT.md`. Lies danach `README.md`, alle Dateien in `specs/` und schau dir alle Bilder in `reference/` an.

So arbeitest du:
1. Aktualisiere `master` (`git pull`) und lege davon den Branch `feature/living-glass-design` an. Falls du schon eine eigene Kopie des Pakets in deinem Branch hast: löschen, ab jetzt gilt nur noch der Stand auf `master`.
2. **Vor jeder Phase** holst du dir den neuesten SPOT: `git fetch origin && git merge origin/master`. Danach liest du `design/atelier/CHANGELOG.md` und den Diff von `design/atelier`. Den SPOT selbst änderst du nie; Widersprüche meldest du mir.
3. Arbeite die Phasen aus `specs/06-migration-umsetzungsplan.md` der Reihe nach ab. Starte mit Phase 0 (Tests aufsetzen und das heutige Verhalten absichern). An Design wird erst danach gearbeitet. Den Login baut eine andere KI nach `specs/08-login.md`, den lässt du aus.
4. Nach JEDER Phase hörst du auf und schickst mir einen Bericht:
   - Was wurde gebaut (Dateien)
   - Gegen welchen SPOT-Stand (Commit-Hash) du gebaut hast
   - Screenshots in den Größen der Referenzbilder (hell + dunkel)
   - Testergebnisse (Gates A1–A11 aus `specs/07`, soweit für die Phase relevant)
   - Offene Punkte und Fragen
   Erst nach meinem „Weiter“ geht es mit der nächsten Phase los.
5. Bestehende Funktionen, Daten, Schnittstellen und Rechte dürfen sich nicht ändern. Was keine echten Daten hat, wird ausgeblendet, nicht erfunden.
6. Sauber programmieren: TypeScript strikt, keine harten Farben, Dateien unter 200 Zeilen, Atomic Design, kleine thematische Commits. Alle Regeln stehen im Master-Prompt.
7. Nicht deployen und nichts auf `master` pushen oder mergen ohne mein ausdrückliches Go. Pushen auf deinen Feature-Branch ist ok.

Bevor du anfängst: Sag mir in 5–10 Sätzen, wie du den Auftrag verstanden hast und was du in Phase 0 konkret tun wirst. Dann starte.
