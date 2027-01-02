/* Atelier · Umsetzungsstand – einzige Quelle für „was ist wo“.
 * Pflege: Claude (Design/Abnahme). Codex meldet Änderungen über Trello, nicht hier.
 * design: fehlt | entwurf | freigegeben
 * build:  offen | läuft | abnahme | nacharbeit | gemergt
 * Wird in ansicht.html (#stand) angezeigt. */
window.ATELIER_STATUS = {
  stand: '2026-12-26',
  spot: '6aa7783',
  board: 'https://trello.com/b/FfDAFCnB/familyhub',
  screens: [
    { id: 'fundament', name: 'Fundament & Shell', route: 'alle', spec: '01–07', ref: '01–07', design: 'freigegeben', build: 'gemergt', branch: 'feature/atelier-paket-2', next: 'Abgenommen und in master. Live nach dem nächsten Deploy' },
    { id: 'uebersicht', name: 'Übersicht', route: '/', spec: '02 §6', ref: '01, 03, 04, 06', design: 'freigegeben', build: 'gemergt', branch: 'feature/atelier-paket-2', next: 'Abgenommen und in master. Live nach dem nächsten Deploy' },
    { id: 'wand', name: 'Wandmodus', route: '/wall', spec: '02 §7', ref: '02, 05', design: 'freigegeben', build: 'gemergt', branch: 'feature/atelier-paket-2', next: 'Abgenommen und in master. Live nach dem nächsten Deploy' },
    { id: 'login', name: 'Login', route: '/login', spec: '08', ref: '08–12', design: 'freigegeben', build: 'gemergt', branch: 'feature/atelier-login', next: 'Fertig. Folgeticket: Feld ohne Passwort-Vorschläge' },
    { id: 'essensplan', name: 'Essensplan', route: '/meals', spec: '09', ref: '13–14', design: 'freigegeben', build: 'gemergt', branch: 'feature/atelier-essensplan-fix', next: 'Abgenommen und in master. Live nach dem nächsten Deploy' },
    { id: 'rezept', name: 'Rezept: Zutaten, Foto, Detail', route: '/meals', spec: '09 §8', ref: '45–51', design: 'freigegeben', build: 'gemergt', branch: 'feature/atelier-paket-5', next: 'Deploy' },
    { id: 'login-feld', name: 'Login: Feld ohne Passwort-Vorschläge', route: '/login', spec: '08 §8', ref: '08–12', design: 'freigegeben', build: 'gemergt', branch: 'feature/atelier-paket-5', next: 'Deploy' },
    { id: 'pinnwand', name: 'Pinnwand', route: '/notes', spec: '10', ref: '15–20', design: 'freigegeben', build: 'gemergt', branch: 'feature/atelier-pinnwand-fix', next: 'Abgenommen und in master. Live nach dem nächsten Deploy' },
    { id: 'einkauf', name: 'Einkauf', route: '/shopping', spec: '11', ref: '21–26', design: 'freigegeben', build: 'gemergt', branch: 'feature/atelier-einkauf-fix', next: 'Abgenommen und in master. Live nach dem nächsten Deploy' },
    { id: 'aufgaben', name: 'Aufgaben & Routinen', route: '/tasks', spec: '12', ref: '27–32', design: 'freigegeben', build: 'gemergt', branch: 'feature/atelier-aufgaben-fix', next: 'Abgenommen und in master. Live nach dem nächsten Deploy' },
    { id: 'kalender', name: 'Kalender', route: '/calendar', spec: '13', ref: '33–38', design: 'freigegeben', build: 'gemergt', branch: 'feature/atelier-kalender-fix', next: 'Abgenommen und in master. Live nach dem nächsten Deploy' },
    { id: 'schule', name: 'Schule', route: '/school', spec: '14', ref: '39–44', design: 'freigegeben', build: 'gemergt', branch: 'feature/atelier-schule-fix', next: 'Abgenommen und in master. Live nach dem nächsten Deploy' },
    { id: 'haushalt', name: 'Haushalt', route: '/household', spec: '15', ref: '52–57', design: 'freigegeben', build: 'gemergt', branch: 'feature/atelier-paket-2', next: 'Abgenommen und in master. Live nach dem nächsten Deploy' },
    { id: 'ziele-schaetze', name: 'Ziele & Schätze', route: '/goals, /rewards', spec: '16', ref: '58–63', design: 'freigegeben', build: 'gemergt', branch: 'feature/atelier-paket-3', next: 'Abgenommen und in master. Live nach dem nächsten Deploy' },
    { id: 'erinnerungen', name: 'Erinnerungen', route: '/memories', spec: '17', ref: '64–69', design: 'freigegeben', build: 'gemergt', branch: 'feature/atelier-paket-3', next: 'Abgenommen und in master. Live nach dem nächsten Deploy' },
    { id: 'familie', name: 'Familie & Einstellungen', route: '/family, /settings', spec: '18', ref: '70–75', design: 'freigegeben', build: 'gemergt', branch: 'feature/atelier-paket-3', next: 'Abgenommen und in master. Live nach dem nächsten Deploy' },
    { id: 'listen', name: 'Listen', route: '/lists', spec: '19', ref: '76–80', design: 'freigegeben', build: 'gemergt', branch: 'feature/atelier-paket-2', next: 'Abgenommen und in master. Live nach dem nächsten Deploy' },
    { id: 'hilfe-admin', name: 'Hilfe & Admin', route: '/help, /admin', spec: '20', ref: '81–85', design: 'freigegeben', build: 'gemergt', branch: 'feature/atelier-paket-4', next: 'Abgenommen und in master. Live nach dem nächsten Deploy' },
    { id: 'setup', name: 'Setup, Join, Share, 404', route: '/setup, /join, /share, *', spec: '21', ref: '86–90', design: 'freigegeben', build: 'gemergt', branch: 'feature/atelier-paket-5', next: 'Deploy' },
    { id: 'mein-tag', name: 'Mein Tag (Kinder)', route: '/ (Rolle CHILD)', spec: '22', ref: '91–94', design: 'freigegeben', build: 'gemergt', branch: 'feature/kid-home', next: 'Abnahme Desktop, Tablet, Handy, hell und Abend' },
    { id: 'kartenkasten', name: 'Die Tafel und der Kartenkasten', route: '/board', spec: '23', ref: '103–110', design: 'freigegeben', build: 'gemergt', branch: 'feature/tafel', next: 'Offen: Bild an Aufgaben und Routinen, Lob-Notiz' },
    { id: 'wochenplaner', name: 'Wochenplaner (Unsere Woche)', route: '/board?seite=woche', spec: '33', ref: '130–133', design: 'freigegeben', build: 'gemergt', branch: 'feature/wochenplaner', next: 'Rückmeldung vom echten Handy. Offen: Kinderansicht, nur auf Ansage' },
    { id: 'heimkino', name: 'Heimkino', route: '/cinema', spec: '24', ref: '111–117', design: 'freigegeben', build: 'gemergt', branch: 'feature/heimkino', next: 'Fertig und live' },
    { id: 'rezept-magnet', name: 'Rezept-Magnet', route: '/meals', spec: '25', ref: '118–120, 123', design: 'freigegeben', build: 'gemergt', branch: 'feature/rezept-magnet-scanner', next: 'Fertig und live' },
    { id: 'scanner', name: 'Leer? Piep! (Scanner)', route: '/shopping', spec: '26', ref: '121–123', design: 'freigegeben', build: 'gemergt', branch: 'feature/rezept-magnet-scanner', next: 'Fertig und live' },
    { id: 'geteilte-links', name: 'Geteilte Links', route: '/memories/links', spec: '27', ref: '124–125', design: 'freigegeben', build: 'gemergt', branch: 'feature/geteilte-links', next: 'Fertig und live' },
    { id: 'standard', name: 'Atelier als Standard', route: 'alle', spec: '06 Phase 7', ref: '04–06', design: 'freigegeben', build: 'gemergt', branch: 'feature/atelier-paket-5', next: 'Raspberry-Pi-Test nach dem Deploy' }
  ]
};
