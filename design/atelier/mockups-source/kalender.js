// Kalender „Wochenblatt“ – gemeinsame Bausteine für kalender*.html (nur Referenz, nicht 1:1 Code)
// URL-Parameter: ?theme=dark → Abendmodus · ?as=paul → Kind-Sicht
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
    eye: '<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    cake: '<path d="M4 21h16M5 21v-7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v7"/><path d="M5 16c2 1.5 3.5 1.5 5 0s3-1.5 4 0 3 1.5 5 0M12 12V8"/><path d="M12 4.5c.8.8.8 2 0 2.5-.8-.5-.8-1.7 0-2.5z"/>',
  };
  document.write(`<svg width="0" height="0" style="position:absolute">${Object.entries(s).map(([k, d]) =>
    `<symbol id="e-${k}" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</g></symbol>`).join('')}</svg>`);
  window.ei = (n, cls = '') => `<svg class="icon ${cls}"><use href="#e-${n}"/></svg>`;
})();

// Demo-Familie · „heute“ = Mi 9. Dezember 2026, 15:42 · Farbe = member.palette über resolveMemberColor()
const M = {
  Jonas: { acc: 'clay', role: 'Elternteil · Admin' }, Miriam: { acc: 'plum', role: 'Elternteil' },
  Paul: { acc: 'sage', role: 'Kind' }, Lina: { acc: 'dove', role: 'Kind' }, Ida: { acc: 'butter', role: 'Kind' },
};
const ALL = Object.keys(M);
const av = (n, size = '') => `<span class="avatar ${size}" data-acc="${M[n].acc}" style="--c:var(--av)" aria-hidden="true">${n[0]}</span>`;
const avs = (ns, size = '') => `<span class="stack">${ns.map(n => av(n, size)).join('')}</span>`;

// FamilyCalendar (type) · Farbe = calendar.color · Google-Termine: keine Personen, Erinnerungen, Wiederholung
const CALS = [
  { id: 'fam', n: 'Familie', acc: 'sage', ty: 'Gemeinsam', on: 1 },
  { id: 'jonas', n: 'Jonas', acc: 'clay', ty: 'Persönlich', on: 1, own: 'Jonas' },
  { id: 'miriam', n: 'Miriam', acc: 'plum', ty: 'Persönlich', on: 1, own: 'Miriam' },
  { id: 'arbeit', n: 'Jonas · Arbeit', acc: 'clay', ty: 'Google · ohne Personen', on: 1, ic: 'link', own: 'Jonas' },
  { id: 'schule', n: 'Schule 3b', acc: 'dove', ty: 'Abo · nur lesen', on: 1, ic: 'link' },
  { id: 'geb', n: 'Geburtstage', acc: 'butter', ty: 'Automatisch', on: 1, ic: 'cake' },
];
const DAYS = [['Mo', 7], ['Di', 8], ['Mi', 9], ['Do', 10], ['Fr', 11], ['Sa', 12], ['So', 13]];
const TODAY = 2, NOW = 15.7, H0 = 7, H1 = 22;
// Kind-Sicht: Server maskiert private Termine (title „Privater Termin“, keine Personen, editable false)
const KID = Q.get('as') === 'paul', ME = KID ? 'Paul' : 'Jonas';
const evTitle = e => e.priv ? (KID ? `${ei('lock')}Privater Termin` : `${ei('lock')}${e.t}`) : `${e.rep ? ei('repeat') : ''}${e.t}`;
const evWho = e => e.priv && KID ? [] : e.who;

// CalendarEvent · d = Tag (0 = Mo), s/e = Stunden, who = members[], cal = calendar.id
const EV = [
  { d: 0, s: 16, e: 17, t: 'Schwimmkurs', who: ['Paul'], cal: 'fam', loc: 'Hallenbad Süd', rep: 1 },
  { d: 0, s: 16, e: 17, t: 'Ballett', who: ['Lina'], cal: 'fam', loc: 'Tanzschule Wirbel', rep: 1 },
  { d: 0, s: 19.5, e: 21, t: 'Elternabend 3b', who: [], cal: 'schule', loc: 'Grundschule, Raum 12' },
  { d: 1, s: 7.5, e: 8.25, t: 'Zahnarzt Ida', who: ['Jonas', 'Ida'], cal: 'jonas' },
  { d: 1, s: 17, e: 18.5, t: 'Fußballtraining', who: ['Paul'], cal: 'fam', loc: 'Sportpark Nord', rep: 1 },
  { d: 1, s: 20, e: 21, t: 'Yoga', who: ['Miriam'], cal: 'miriam', rep: 1 },
  { d: 2, s: 9, e: 12.5, t: 'Homeoffice-Block', who: [], cal: 'arbeit', priv: 1 },
  { d: 2, s: 14.5, e: 15.5, t: 'Geigenunterricht', who: ['Lina'], cal: 'fam', loc: 'Musikschule', rep: 1 },
  { d: 2, s: 16.5, e: 17.5, t: 'Kinderarzt (U9)', who: ['Miriam', 'Ida'], cal: 'miriam', loc: 'Praxis am Lindenplatz', next: 1 },
  { d: 2, s: 19, e: 20.5, t: 'Chorprobe', who: ['Miriam'], cal: 'miriam', rep: 1 },
  { d: 3, s: 9, e: 10.5, t: 'Handwerker Heizung', who: ['Jonas'], cal: 'jonas', loc: 'Zuhause' },
  { d: 3, s: 15, e: 16.5, t: 'Spielnachmittag bei Emil', who: ['Ida'], cal: 'fam' },
  { d: 3, s: 17, e: 18.5, t: 'Fußballtraining', who: ['Paul'], cal: 'fam', loc: 'Sportpark Nord', rep: 1 },
  { d: 4, s: 15, e: 18, t: 'Kindergeburtstag Mila', who: ['Lina'], cal: 'fam', loc: 'Trampolinhalle' },
  { d: 4, s: 18.5, e: 21, t: 'Adventsmarkt', who: ALL, cal: 'fam', loc: 'Marktplatz', pop: 1 },
  { d: 5, s: 10, e: 12.5, t: 'Fußballturnier', who: ['Jonas', 'Paul'], cal: 'fam', loc: 'Sportpark Nord' },
  { d: 5, s: 15, e: 17.5, t: 'Plätzchen backen bei Oma', who: ['Miriam', 'Paul', 'Lina', 'Ida'], cal: 'fam' },
  { d: 6, s: 11, e: 13, t: 'Brunch mit Nachbarn', who: ALL, cal: 'fam', loc: 'Bei Familie Roth' },
  { d: 6, s: 16, e: 17, t: 'Videoanruf Tante Ella', who: ['Miriam', 'Ida'], cal: 'miriam' },
];
// Ganztägig · Zeile (lane) fest, d0–d1 = Spanne
const ALLDAY = [
  { d0: 0, d1: 4, lane: 0, t: 'Projektwoche „Wald“', who: ['Paul'], cal: 'schule' },
  { d0: 6, d1: 6, lane: 0, t: '3. Advent', who: [], cal: 'fam' },
  { d0: 2, d1: 2, lane: 1, t: 'Oma wird 75', who: [], cal: 'geb', cake: 1 },
];

const accOf = ev => evWho(ev).length ? M[ev.who[0]].acc : CALS.find(c => c.id === ev.cal).acc;
const hm = h => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
// Linie links = eine Farbe je Person (wie eventColorGradient), sonst Kalenderfarbe
function rail(ev) {
  if (evWho(ev).length < 2) return `<i class="rl" data-acc="${accOf(ev)}"></i>`;
  return `<i class="rl multi">${ev.who.map(n => `<b data-acc="${M[n].acc}"></b>`).join('')}</i>`;
}
// Spalten für überlappende Termine eines Tages
function layout(list) {
  const out = list.map(e => ({ ...e, col: 0, cols: 1 }));
  out.forEach((e, i) => {
    const over = out.filter((o, j) => j !== i && o.s < e.e && e.s < o.e);
    if (over.length) { e.cols = over.length + 1; e.col = out.filter((o, j) => j < i && o.s < e.e && e.s < o.e).length; }
  });
  return out;
}
