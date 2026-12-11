# Startnachricht für die Login-KI

Kopiere den Text unter der Linie in den Chat der Umsetzungs-KI.

---

Hallo! Du baust die neue **Login-Seite** von FamilyHub (Repo `QuickLinkNet/familyhub`, Vite + React 19 + TS + MUI 7) im Design „Atelier“.

**Single Point of Truth (SPOT):** im Repo auf `master` unter `design/atelier/`. Einstieg: `design/atelier/ansicht.html` (im Browser öffnen) → Abschnitt **„Login“**. Dort ist alles verlinkt.

**Vor dem Start und vor jedem weiteren Arbeitsschritt:** `git fetch origin && git merge origin/master`, dann `design/atelier/CHANGELOG.md` lesen. Den SPOT änderst du nie selbst, Widersprüche meldest du mir.

**Was du lesen und befolgen musst:**
1. `design/atelier/specs/08-login.md`: die komplette Login-Spec (Aufbau, Zustände, Barrierefreiheit, Komponenten, Abnahme).
2. `design/atelier/reference/08–12`: verbindliche Bilder (Desktop, Tablet, Mobile, Abend, Board).
3. `design/atelier/mockups-source/login.html`: HTML/CSS als Maßreferenz für Abstände, Größen und Farben.
4. `design/atelier/specs/01-design-grundlagen.md` und `tokens/`: Farben, Schriften, Radien. Bei Abweichungen gewinnt `tokens/atelier.tokens.json`.

**Regeln:**
- **Branch:** Arbeite auf einem eigenen Branch `feature/atelier-login`, erstellt vom aktuellen Stand von `feature/living-glass-design` (falls es den noch nicht gibt: von `master`).
- **Nur die Darstellung ändert sich.** Die Login-Logik, API, DB, Rollen, PIN/Passwort-Regeln, CSRF und Weiterleitung bleiben exakt wie sie sind.
- **Nichts erfinden:** keine Fotos, kein Zahnrad, keine persönlichen Symbole. Rollen-Symbol: Admin = Bildschirm, Elternteil = Herz, Kind = Stern.
- **Sauberer Code:** Komponenten in `src/features/auth/components/`, jede Datei unter 200 Zeilen, keine Hex-Farben in Komponenten.
- **Nicht ohne meine Freigabe:** kein Deploy, kein Push auf `master`, kein Merge. Pushen auf deinen Feature-Branch ist ok.
- **Im Bericht** nennst du den SPOT-Stand (Commit-Hash), gegen den du gebaut hast.
- **Nachweis am Ende:** Screenshots in 1920 × 1080, 800 × 1280 und 390 × 844 (plus Abendmodus) neben den Referenzen, dazu die abgehakte Checkliste aus `specs/08`, Abschnitt 7.

Bitte erkläre mir zuerst in ein paar Sätzen, was du verstanden hast und wie du vorgehst. Danach startest du.
