// Schule „Ranzen“ – Daten und Bausteine für schule*.html (nur Referenz, nicht 1:1 Code)
// URL-Parameter: ?theme=dark → Abend · ?as=paul → Kind-Sicht · ?kid=lina|ida → anderes Kind gewählt
(function () {
  const q = new URLSearchParams(location.search);
  window.Q = q;
  if (q.get('theme') === 'dark') {
    document.documentElement.classList.add('dark');
    document.write('<link rel="stylesheet" href="dark.css">');
  }
  const s = {
    edit: '<path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12.5c.1.8.7 1.5 1.6 1.5h6.8c.9 0 1.5-.7 1.6-1.5L18 7M9 7V4.5c0-.3.2-.5.5-.5h5c.3 0 .5.2.5.5V7"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
    repeat: '<path d="M17 3l3 3-3 3"/><path d="M4 11V9.5A3.5 3.5 0 0 1 7.5 6H20"/><path d="M7 21l-3-3 3-3"/><path d="M20 13v1.5a3.5 3.5 0 0 1-3.5 3.5H4"/>',
    ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    book: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 0 4 20.5z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v15h5.5a1.5 1.5 0 0 1 1.5 1.5z"/>',
    test: '<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4V3h6v1M8.5 10l1.5 1.5 3-3M8.5 16h7"/>',
    bag: '<path d="M6 8h12a1.5 1.5 0 0 1 1.5 1.5V19a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2V9.5A1.5 1.5 0 0 1 6 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2M4.5 13h15M11 13v2h2v-2"/>',
    room: '<path d="M5 21V4.5A1.5 1.5 0 0 1 6.5 3h9A1.5 1.5 0 0 1 17 4.5V21M3 21h18M13.5 12h.01"/>',
    alert: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17h.01"/>',
  };
  document.write(`<svg width="0" height="0" style="position:absolute">${Object.entries(s).map(([k, d]) =>
    `<symbol id="e-${k}" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</g></symbol>`).join('')}</svg>`);
  window.ei = (n, cls = '') => `<svg class="icon ${cls}"><use href="#e-${n}"/></svg>`;
})();

// Demo-Familie · „heute“ = Mi 9. Dezember 2026, 15:42 (wie Kalender)
const M = {
  Jonas: { acc: 'clay', role: 'Elternteil · Admin' }, Miriam: { acc: 'plum', role: 'Elternteil' },
  Paul: { acc: 'sage', role: 'Kind' }, Lina: { acc: 'dove', role: 'Kind' }, Ida: { acc: 'butter', role: 'Kind' },
};
const KIDS = ['Paul', 'Lina', 'Ida'];
const av = (n, size = '') => `<span class="avatar ${size}" data-acc="${M[n].acc}" style="--c:var(--av)" aria-hidden="true">${n[0]}</span>`;
const KID = Q.get('as') === 'paul', ME = KID ? 'Paul' : 'Jonas';
const SEL = { lina: 'Lina', ida: 'Ida' }[Q.get('kid')] || 'Paul';
const DAYS = [['Mo', 'Montag', 7], ['Di', 'Dienstag', 8], ['Mi', 'Mittwoch', 9], ['Do', 'Donnerstag', 10], ['Fr', 'Freitag', 11]];
const TODAY = 2, NOW = 15.7;

// Fachfarbe: die 6 Server-Farben (SchoolService::COLORS) → member.palette (nächste Atelier-Farbe)
const COLOR_MAP = { '#D6855F': 'clay', '#4F8A62': 'sage', '#5B7DB1': 'dove', '#9B6BB1': 'plum', '#CB8B33': 'butter', '#C85C5C': 'rose' };
const SUBJ = { Deutsch: 'rose', Mathe: 'dove', Sachunterricht: 'sage', Englisch: 'plum', Sport: 'butter', Musik: 'clay', Kunst: 'clay', Religion: 'butter',
  Französisch: 'plum', Biologie: 'sage', Erdkunde: 'sage', Geschichte: 'butter' };
const subAcc = s => SUBJ[s] || 'gray';

// Stundenzeiten (Grundschule / Gymnasium) – nur Demo, lessons haben freie Zeiten
const P = [[8, 8.75], [8.83, 9.58], [9.92, 10.67], [10.75, 11.5], [11.75, 12.5], [12.58, 13.33], [14, 14.75], [14.83, 15.58]];
const TEA = { Deutsch: 'Fr. Albers', Mathe: 'Hr. Yilmaz', Sachunterricht: 'Fr. Albers', Englisch: 'Ms. Clarke', Sport: 'Hr. Brandt', Musik: 'Fr. Sommer', Kunst: 'Fr. Sommer', Religion: 'Hr. Pohl' };
const ROOM = { Sport: 'Turnhalle', Musik: 'Musikraum', Kunst: 'Werkraum' };
const plan = rows => rows.flatMap((subs, d) => subs.map((sub, p) => sub && { d, s: P[p][0], e: P[p][1], sub, room: ROOM[sub] || 'R 12', tea: TEA[sub] || '' }).filter(Boolean));
const TT = {
  Paul: plan([
    ['Deutsch', 'Deutsch', 'Mathe', 'Sachunterricht', 'Sport', 'Sport'],
    ['Mathe', 'Deutsch', 'Englisch', 'Kunst', 'Kunst'],
    ['Deutsch', 'Mathe', 'Sachunterricht', 'Musik', 'Religion'],
    ['Mathe', 'Deutsch', 'Sport', 'Sachunterricht', 'Englisch'],
    ['Deutsch', 'Mathe', 'Religion', 'Sachunterricht'],
  ]),
  Lina: plan([
    ['Mathe', 'Mathe', 'Englisch', 'Deutsch', 'Biologie', 'Musik'],
    ['Französisch', 'Deutsch', 'Geschichte', 'Mathe', 'Sport', 'Sport', 'Kunst', 'Kunst'],
    ['Englisch', 'Deutsch', 'Mathe', 'Erdkunde', 'Französisch'],
    ['Deutsch', 'Biologie', 'Englisch', 'Mathe', 'Religion', 'Religion', 'Sport', 'Sport'],
    ['Französisch', 'Englisch', 'Deutsch', 'Mathe', 'Geschichte'],
  ]).map(l => ({ ...l, room: ROOM[l.sub] || 'B 2.14', tea: '' })),
  Ida: [],
};

// SchoolItem · ty = HOMEWORK | TEST · due = Datum im Dezember · done = completedAt gesetzt
const IT = [
  { id: 1, kid: 'Paul', ty: 'HA', sub: 'Deutsch', t: 'Lesetagebuch S. 12–15', due: 8 },
  { id: 2, kid: 'Paul', ty: 'HA', sub: 'Mathe', t: 'Arbeitsheft S. 34, Nr. 1–4', due: 10 },
  { id: 3, kid: 'Paul', ty: 'TEST', sub: 'Sachunterricht', t: 'Wald-Test: Bäume und Blätter', desc: 'Blätter-Karteikarten wiederholen', due: 10 },
  { id: 4, kid: 'Paul', ty: 'HA', sub: 'Deutsch', t: 'Gedicht „Advent“ abschreiben', due: 11 },
  { id: 5, kid: 'Paul', ty: 'TEST', sub: 'Mathe', t: 'Einmaleins 6er und 7er', due: 15 },
  { id: 6, kid: 'Paul', ty: 'HA', sub: 'Mathe', t: 'Arbeitsheft S. 33', due: 9, done: 1 },
  { id: 7, kid: 'Paul', ty: 'HA', sub: 'Sachunterricht', t: 'Drei Blätter sammeln und pressen', due: 8, done: 1 },
  { id: 8, kid: 'Lina', ty: 'HA', sub: 'Französisch', t: 'Vokabeln Unité 3, Seite 48', due: 10 },
  { id: 9, kid: 'Lina', ty: 'TEST', sub: 'Englisch', t: 'Klassenarbeit: Simple Past', desc: 'Workbook S. 20–25 üben', due: 14 },
  { id: 10, kid: 'Lina', ty: 'HA', sub: 'Mathe', t: 'Bruchrechnen Buch S. 71, Nr. 5', due: 9, done: 1 },
];
const open = k => IT.filter(i => i.kid === k && !i.done);
const dueTxt = d => d < 9 ? `seit ${['', '', '', '', '', '', '', 'Mo', 'Di'][d]} ${d}.12.` : d === 9 ? 'heute' : d === 10 ? 'morgen' : d <= 13 ? `${['Fr', 'Sa', 'So'][d - 11]} ${d}.12.` : `${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'][(d - 7) % 7]} ${d}.12.`;
// Ein Kind verwaltet nur eigene Einträge (requireOwnOrAdult), Stunden nur Erwachsene (requireAdult)
const canItem = k => !KID || k === ME;
const hm = h => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
