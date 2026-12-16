/* Atelier · Umsetzungsstand – einzige Quelle für „was ist wo“.
 * Pflege: Claude (Design/Abnahme). Codex meldet Änderungen über Trello, nicht hier.
 * design: fehlt | entwurf | freigegeben
 * build:  offen | läuft | abnahme | nacharbeit | gemergt
 * Wird in ansicht.html (#stand) angezeigt. */
window.ATELIER_STATUS = {
  stand: '2026-12-16',
  spot: '6aa7783',
  board: 'https://trello.com/b/FfDAFCnB/familyhub',
  screens: [
    { id: 'fundament', name: 'Fundament & Shell', route: 'alle', spec: '01–07', ref: '01–07', design: 'freigegeben', build: 'nacharbeit', branch: 'feature/atelier-dashboard', next: 'Codex: Befunde aus dem SPOT-Check auf der Trello-Karte beheben' },
    { id: 'uebersicht', name: 'Übersicht', route: '/', spec: '02 §6', ref: '01, 03, 04, 06', design: 'freigegeben', build: 'nacharbeit', branch: 'feature/atelier-dashboard', next: 'Codex: Befunde aus dem SPOT-Check auf der Trello-Karte beheben' },
    { id: 'wand', name: 'Wandmodus', route: '/wall', spec: '02 §7', ref: '02, 05', design: 'freigegeben', build: 'nacharbeit', branch: 'feature/atelier-dashboard', next: 'Codex: Befunde aus dem SPOT-Check auf der Trello-Karte beheben' },
    { id: 'login', name: 'Login', route: '/login', spec: '08', ref: '08–12', design: 'freigegeben', build: 'gemergt', branch: 'feature/atelier-login', next: 'Fertig. Folgeticket: Feld ohne Passwort-Vorschläge' },
    { id: 'essensplan', name: 'Essensplan', route: '/meals', spec: '09', ref: '13–14', design: 'freigegeben', build: 'nacharbeit', branch: 'feature/atelier-essensplan-fix', next: 'Codex: Befunde aus dem 2. SPOT-Check auf der Trello-Karte beheben' },
    { id: 'rezept', name: 'Rezept: Zutaten, Foto, Detail', route: '/meals', spec: '09 §8', ref: '45–51', design: 'freigegeben', build: 'offen', branch: 'feature/atelier-rezept', next: 'Codex: erst Zutaten, dann Foto und Detail-Ansicht' },
    { id: 'login-feld', name: 'Login: Feld ohne Passwort-Vorschläge', route: '/login', spec: '08 §8', ref: '08–12', design: 'freigegeben', build: 'offen', branch: 'feature/atelier-login-feld', next: 'Codex: Lösungsweg zuerst in Brave, Chrome, Edge prüfen' },
    { id: 'pinnwand', name: 'Pinnwand', route: '/notes', spec: '10', ref: '15–20', design: 'freigegeben', build: 'nacharbeit', branch: 'feature/atelier-pinnwand-fix', next: 'Codex: Befunde aus dem 2. SPOT-Check auf der Trello-Karte beheben' },
    { id: 'einkauf', name: 'Einkauf', route: '/shopping', spec: '11', ref: '21–26', design: 'freigegeben', build: 'nacharbeit', branch: 'feature/atelier-einkauf-fix', next: 'Codex: Befunde aus dem 2. SPOT-Check auf der Trello-Karte beheben' },
    { id: 'aufgaben', name: 'Aufgaben & Routinen', route: '/tasks', spec: '12', ref: '27–32', design: 'freigegeben', build: 'nacharbeit', branch: 'feature/atelier-aufgaben-fix', next: 'Codex: Befunde aus dem 2. SPOT-Check auf der Trello-Karte beheben' },
    { id: 'kalender', name: 'Kalender', route: '/calendar', spec: '13', ref: '33–38', design: 'freigegeben', build: 'nacharbeit', branch: 'feature/atelier-kalender-fix', next: 'Codex: Befunde aus dem 2. SPOT-Check auf der Trello-Karte beheben' },
    { id: 'schule', name: 'Schule', route: '/school', spec: '14', ref: '39–44', design: 'freigegeben', build: 'nacharbeit', branch: 'feature/atelier-schule-fix', next: 'Codex: Befunde aus dem 2. SPOT-Check auf der Trello-Karte beheben' },
    { id: 'haushalt', name: 'Haushalt', route: '/household', spec: '15', ref: '52–57', design: 'freigegeben', build: 'offen', branch: 'feature/atelier-haushalt', next: 'Codex: bauen nach Spec 15' },
    { id: 'ziele-schaetze', name: 'Ziele & Schätze', route: '/goals, /rewards', spec: '16', ref: '58–63', design: 'freigegeben', build: 'offen', branch: 'feature/atelier-ziele-schaetze', next: 'Codex: bauen nach Spec 16' },
    { id: 'erinnerungen', name: 'Erinnerungen', route: '/memories', spec: '17', ref: '64–69', design: 'freigegeben', build: 'offen', branch: 'feature/atelier-erinnerungen', next: 'Codex: bauen nach Spec 17' },
    { id: 'familie', name: 'Familie & Einstellungen', route: '/family, /settings', spec: '18', ref: '70–75', design: 'freigegeben', build: 'offen', branch: 'feature/atelier-familie', next: 'Codex: bauen nach Spec 18' },
    { id: 'listen', name: 'Listen', route: '/lists', spec: '19', ref: '76–80', design: 'freigegeben', build: 'offen', branch: 'feature/atelier-listen', next: 'Codex: bauen nach Spec 19' },
    { id: 'hilfe-admin', name: 'Hilfe & Admin', route: '/help, /admin', spec: '20', ref: '81–85', design: 'freigegeben', build: 'offen', branch: 'feature/atelier-hilfe-admin', next: 'Codex: bauen nach Spec 20' },
    { id: 'setup', name: 'Setup, Join, Share, 404', route: '/setup, /join, /share, *', spec: '21', ref: '86–90', design: 'freigegeben', build: 'offen', branch: 'feature/atelier-haustuer', next: 'Codex: bauen nach Spec 21' },
    { id: 'standard', name: 'Atelier als Standard', route: 'alle', spec: '06 Phase 7', ref: '04–06', design: 'freigegeben', build: 'offen', branch: '', next: 'Am Ende: Abend/Nacht, Motion, Raspberry-Pi-Test, Standard setzen' }
  ]
};
