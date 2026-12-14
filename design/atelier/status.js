/* Atelier · Umsetzungsstand – einzige Quelle für „was ist wo“.
 * Pflege: Claude (Design/Abnahme). Codex meldet Änderungen über Trello, nicht hier.
 * design: fehlt | entwurf | freigegeben
 * build:  offen | läuft | abnahme | nacharbeit | gemergt
 * Wird in ansicht.html (#stand) angezeigt. */
window.ATELIER_STATUS = {
  stand: '2026-12-13',
  spot: '6aa7783',
  board: 'https://trello.com/b/FfDAFCnB/familyhub',
  screens: [
    { id: 'fundament', name: 'Fundament & Shell', route: 'alle', spec: '01–07', ref: '01–07', design: 'freigegeben', build: 'abnahme', branch: 'feature/atelier-dashboard', next: 'Abnahme Shell (Sidebar, Rail, Tab-Bar, Schnell-Anlegen)' },
    { id: 'uebersicht', name: 'Übersicht', route: '/', spec: '02 §6', ref: '01, 03, 04, 06', design: 'freigegeben', build: 'abnahme', branch: 'feature/atelier-dashboard', next: 'Abnahme Desktop/Mobile hell + Abend' },
    { id: 'wand', name: 'Wandmodus', route: '/wall', spec: '02 §7', ref: '02, 05', design: 'freigegeben', build: 'abnahme', branch: 'feature/atelier-dashboard', next: 'Abnahme Tablet 1280 × 800 Tag + Nacht' },
    { id: 'login', name: 'Login', route: '/login', spec: '08', ref: '08–12', design: 'freigegeben', build: 'abnahme', branch: 'feature/atelier-login', next: 'Abnahme, danach als Erstes nach master' },
    { id: 'essensplan', name: 'Essensplan', route: '/meals', spec: '09', ref: '13–14', design: 'freigegeben', build: 'abnahme', branch: 'feature/atelier-essensplan', next: 'Abnahme Wochentisch Desktop + Mobile' },
    { id: 'pinnwand', name: 'Pinnwand', route: '/notes', spec: '10', ref: '15–20', design: 'freigegeben', build: 'offen', branch: 'feature/atelier-pinnwand', next: 'Codex: umsetzen' },
    { id: 'einkauf', name: 'Einkauf', route: '/shopping', spec: '11', ref: '21–26', design: 'freigegeben', build: 'offen', branch: 'feature/atelier-einkauf', next: 'Codex: nach Spec 11 neu umsetzen (alter Stand auf dashboard-Branch ist vor der Spec)' },
    { id: 'aufgaben', name: 'Aufgaben & Routinen', route: '/tasks', spec: '12', ref: '27–32', design: 'freigegeben', build: 'offen', branch: 'feature/atelier-aufgaben', next: 'Codex: nach Spec 12 neu umsetzen' },
    { id: 'kalender', name: 'Kalender', route: '/calendar', spec: '13', ref: '33–38', design: 'freigegeben', build: 'offen', branch: 'feature/atelier-kalender', next: 'Codex: nach Spec 13 umsetzen (alter Stand auf feature/atelier-dashboard 05b8998 ist vor der Spec entstanden)' },
    { id: 'schule', name: 'Schule', route: '/school', spec: '14', ref: '39–44', design: 'freigegeben', build: 'offen', branch: 'feature/atelier-schule', next: 'Codex: nach Spec 14 umsetzen' },
    { id: 'haushalt', name: 'Haushalt', route: '/household', spec: '–', ref: '–', design: 'fehlt', build: 'offen', branch: '', next: 'Claude: Design' },
    { id: 'ziele-schaetze', name: 'Ziele & Schätze', route: '/goals, /rewards', spec: '–', ref: '–', design: 'fehlt', build: 'offen', branch: '', next: 'Claude: Design (Sterne aus Spec 12 weiterführen)' },
    { id: 'erinnerungen', name: 'Erinnerungen', route: '/memories', spec: '–', ref: '–', design: 'fehlt', build: 'offen', branch: '', next: 'Claude: Design' },
    { id: 'familie', name: 'Familie & Einstellungen', route: '/family', spec: '–', ref: '–', design: 'fehlt', build: 'offen', branch: '', next: 'Claude: Design' },
    { id: 'listen', name: 'Listen', route: '/lists', spec: '–', ref: '–', design: 'fehlt', build: 'offen', branch: '', next: 'Claude: Design (Muster aus Einkauf)' },
    { id: 'hilfe-admin', name: 'Hilfe & Admin', route: '/help, /admin', spec: '–', ref: '–', design: 'fehlt', build: 'offen', branch: '', next: 'Claude: Design' },
    { id: 'setup', name: 'Setup, Join, Share, 404', route: '/setup, /join, /share, *', spec: '–', ref: '–', design: 'fehlt', build: 'offen', branch: '', next: 'Claude: Design' },
    { id: 'standard', name: 'Atelier als Standard', route: 'alle', spec: '06 Phase 7', ref: '04–06', design: 'freigegeben', build: 'offen', branch: '', next: 'Am Ende: Abend/Nacht, Motion, Raspberry-Pi-Test, Standard setzen' }
  ]
};
