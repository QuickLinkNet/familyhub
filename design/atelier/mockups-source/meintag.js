// „Mein Tag“ – Startseite für Kinder. Daten und Bausteine für meintag*.html (nur Referenz, nicht 1:1 Code)
// ?state=abgehakt|geschafft|frei · ?theme=dark (Abend)
(function () {
  const q = new URLSearchParams(location.search); window.Q = q;
  if (q.get('theme') === 'dark') { document.documentElement.classList.add('dark'); document.write('<link rel="stylesheet" href="dark.css">'); }
})();
const ST = Q.get('state') || '', EVE = Q.get('theme') === 'dark';
const M = { Paul: { acc: 'sage' }, Jonas: { acc: 'clay' }, Miriam: { acc: 'plum' }, Lina: { acc: 'dove' }, Ida: { acc: 'butter' } };
const av = (n, c = '') => `<span class="avatar ${c}" data-acc="${M[n].acc}" style="--c:var(--av)" aria-hidden="true">${n[0]}</span>`;
const STAR = '<svg class="st-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500l2.900 6 6.600.9-4.800 4.600 1.200 6.500L12 17.400l-5.900 3.100 1.200-6.500L2.500 9.400l6.600-.9z"/></svg>';
const OK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>';

/* ---------- Aufgaben: Routinen als Gruppen, Einzelaufgaben mit Sternen ---------- */
const ROUT = [
  { k: 'morgen', t: 'Morgens', i: '🌅', items: [['🪥', 'Zähne putzen'], ['🛏️', 'Bett machen'], ['🎒', 'Ranzen packen']], done: 3 },
  { k: 'abend', t: 'Abends', i: '🌙', items: [['🪥', 'Zähne putzen'], ['👕', 'Kleidung rauslegen'], ['📖', '15 Minuten lesen']], done: EVE ? 1 : 0 },
];
let TASKS = [
  { i: '🗞️', t: 'Altpapier rausbringen', s: 2, done: true },
  { i: '🧸', t: 'Zimmer aufräumen', s: 3, done: ST === 'abgehakt', fresh: ST === 'abgehakt', by: 'bis zum Abendessen' },
  { i: '🐹', t: 'Hamster füttern', s: 1, done: EVE, by: 'mit Lina' },
];
if (ST === 'geschafft') { TASKS.forEach(t => { t.done = true; }); ROUT.forEach(r => { r.done = r.items.length; }); }
if (ST === 'frei') { TASKS = []; ROUT.length = 0; }
const ALL = TASKS.length + ROUT.reduce((a, r) => a + r.items.length, 0);
const DONE = TASKS.filter(t => t.done).length + ROUT.reduce((a, r) => a + r.done, 0);
const EARNED = TASKS.filter(t => t.done).reduce((a, t) => a + t.s, 0);
const STARS = 42 + (ST === 'abgehakt' || ST === 'geschafft' ? 3 : 0) + (ST === 'geschafft' || EVE ? 1 : 0);

const ring = (n, z, size = 64) => { const r = size / 2 - 6, c = 2 * Math.PI * r; return `<svg class="pr" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" aria-hidden="true"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="pr0"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="pr1" style="stroke-dasharray:${z ? n / z * c : 0} ${c}"/></svg>`; };
const routine = r => { const all = r.done >= r.items.length; return `<div class="rt ${all ? 'all' : ''}"><div class="rt-h"><span class="rt-i">${r.i}</span><b>${r.t}</b><small>${all ? 'Alles erledigt' : `${r.done} von ${r.items.length}`}</small></div><div class="rt-l">${r.items.map(([i, t], x) => `<span class="pill ${x < r.done ? 'on' : ''}" role="checkbox" aria-checked="${x < r.done}"><i>${x < r.done ? OK : i}</i>${t}</span>`).join('')}</div></div>`; };
const task = t => `<div class="tk ${t.done ? 'on' : ''} ${t.fresh ? 'fresh' : ''}" role="checkbox" aria-checked="${t.done}"><span class="tk-c">${t.done ? OK : ''}</span><span class="tk-e">${t.i}</span><span class="tk-t"><b>${t.t}</b>${t.by && !t.done ? `<small>${t.by}</small>` : ''}</span><span class="tk-s">+${t.s}${STAR}</span>${t.fresh ? `<span class="burst" aria-hidden="true">${'<u></u>'.repeat(8)}</span>` : ''}</div>`;
const tasksHTML = () => {
  if (ST === 'frei') return `<section class="glass card mine"><div class="free"><span class="big">🎈</span><h2>Heute hast du frei!</h2><p>Keine Aufgaben für dich. Viel Spaß beim Spielen.</p></div></section>`;
  const order = EVE ? [ROUT[1], ROUT[0]] : ROUT;
  const won = DONE >= ALL;
  return `<section class="glass card mine ${won ? 'won' : ''}"><div class="mh"><div class="mh-t"><div class="eyebrow">Meine Aufgaben</div><h2>${won ? 'Alles <em>geschafft!</em>' : `Noch <em>${ALL - DONE}</em> für heute`}</h2></div><div class="mh-r">${ring(DONE, ALL, 72)}<b>${DONE}<small>/${ALL}</small></b></div></div>
    ${won ? `<div class="cheer"><span>🏆</span><div><b>Super gemacht, Paul!</b><small>Heute verdient: +${EARNED} Sterne</small></div></div>` : ''}
    <div class="tks">${TASKS.map(task).join('')}</div>${order.map(routine).join('')}
    ${won ? '<div class="conf" aria-hidden="true">' + Array.from({ length: 24 }, (_, i) => `<u style="left:${(i * 61.8 + 7) % 97}%;top:${(i * i * 13 + i * 5) % 40}%;transform:rotate(${i * 41}deg);background:${['#c98b6b', '#d4ad55', '#7a93ad', '#9b7aa6', '#6f9a7e'][i % 5]}"></u>`).join('') + '</div>' : ''}</section>`;
};

/* ---------- Sternenglas ---------- */
const NEXT = { i: '🎬', t: 'Kinoabend', c: 50 };
const jarSVG = f => { const top = 128 - f * 92; let s = ''; for (let r = 0; r < 8; r++) for (let c = 0; c < 6; c++) { const y = 122 - r * 15, x = 20 + c * 14 + (r % 2 ? 7 : 0); if (y > top && x < 102) s += `<path transform="translate(${x} ${y}) rotate(${(r * 31 + c * 47) % 70}) scale(.72)" d="M0-11l3.200 6.700 7.300 1-5.300 5.100 1.300 7.200L0 5.600l-6.500 3.400 1.300-7.200-5.300-5.100 7.300-1z"/>`; }
  return `<svg viewBox="0 0 120 146" aria-hidden="true"><path d="M26 24h68q0 8 8 14 8 7 8 18v66q0 16-16 16H26q-16 0-16-16V56q0-11 8-18 8-6 8-14z" class="gl"/><g class="ss">${s}</g><path d="M22 54v58" class="sh2"/><rect x="22" y="10" width="76" height="16" rx="6" class="lid"/></svg>`; };
const jarHTML = (o = {}) => { const left = Math.max(0, NEXT.c - STARS), f = Math.min(1, STARS / NEXT.c); return `<section class="glass card myjar" data-acc="sage"><div class="eyebrow">Mein Sternenglas</div><div class="jw">${jarSVG(f)}<div class="jx"><b class="num">${STARS}${STAR}</b><span>${ST === 'abgehakt' ? '<em class="plus">+3 gerade eben</em>' : 'Sterne gesammelt'}</span></div></div>
    <div class="nx"><span class="nx-e">${NEXT.i}</span><div class="nx-t"><small>Mein nächster Wunsch</small><b>${NEXT.t}</b><i><u style="width:${f * 100}%"></u></i><small>${left ? `noch <b>${left}</b> Sterne` : 'Du hast genug Sterne!'}</small></div></div>
    ${o.short ? '' : `<div class="jb"><span class="btn ${left ? '' : 'primary'}">${left ? 'Zum Wunschregal' : `${NEXT.i} Wunsch einlösen`}</span></div>`}</section>`; };

/* ---------- Heute: Plan, Essen, Schule, Ziel ---------- */
const NOW = EVE ? '19:40' : '10:15';
const PLAN = [
  { t: '08:00', e: '13:15', i: '🏫', x: 'Schule', s: '4 Stunden · Sport' },
  { t: '15:30', e: '17:00', i: '⚽', x: 'Fußballtraining', s: 'Papa fährt dich', who: 'Jonas' },
  { t: '18:30', e: '19:15', i: '🍝', x: 'Abendessen', s: 'Alle zusammen' },
  { t: '19:45', e: '20:00', i: '🌙', x: 'Ab ins Bett', s: 'Vorher Abendroutine' },
].map(p => ({ ...p, past: p.e <= NOW, cur: p.t <= NOW && NOW < p.e }));
{ const n = PLAN.find(p => !p.past && !p.cur); if (n) n.next = true; }
const PRIV = { t: '17:00', e: '18:00', x: 'Termin von Mama', s: 'privat' };
const planHTML = () => `<section class="glass card plan"><div class="card-h"><span class="ic">📅</span><h3>${EVE ? 'Heute Abend' : 'Mein Tag'}</h3></div><div class="pl">${PLAN.concat(PRIV).filter(p => !(EVE && (p.past || p.e <= NOW))).sort((x, y) => x.t.localeCompare(y.t)).map(p => p === PRIV ? `<div class="pe priv"><time>${p.t}</time><span class="pe-e">🔒</span><div><b>${p.x}</b><small>${p.s}</small></div>${av('Miriam')}</div>` : `<div class="pe ${p.past ? 'past' : ''} ${p.next ? 'next' : ''} ${p.cur ? 'cur' : ''}"><time>${p.t}</time><span class="pe-e">${p.i}</span><div><b>${p.x}</b><small>${p.next ? 'Als Nächstes · ' : p.cur ? 'Jetzt · ' : ''}${p.s}</small></div>${p.who ? av(p.who) : ''}</div>`).join('')}</div><a class="link">Morgen: Samstag, keine Schule 🎉</a></section>`;
const mealHTML = () => `<section class="glass card meal"><div class="card-h"><span class="ic">🍽️</span><h3>Heute gibt's</h3></div><div class="ml"><span class="ml-e">🍝</span><div><b>Spaghetti Bolognese</b><small>Morgen: Pizza 🍕</small></div></div></section>`;
const schoolHTML = () => `<section class="glass card school"><div class="card-h"><span class="ic">🎒</span><h3>Schule</h3></div><div class="hw"><span class="tk-c"></span><div><b>Mathe: Seite 42, Nr. 3</b><small>bis Montag</small></div></div><div class="hw on"><span class="tk-c">${OK}</span><div><b>Gedicht üben</b><small>erledigt</small></div></div><div class="mo"><small>Montag</small><span>🔢 Mathe</span><span>📘 Deutsch</span><span>🏃 Sport · Turnbeutel!</span></div></section>`;
const goalHTML = () => `<section class="glass card goal" data-acc="sage"><div class="card-h"><span class="ic">🌳</span><h3>Unser Familienziel</h3></div><b class="gt">Zehn Winterspaziergänge</b><div class="gw"><i><u style="width:70%"></u></i><span><b>7</b> von 10</span></div><small>Noch 3 Spaziergänge. Ihr schafft das!</small></section>`;
const tomorrowHTML = () => `<section class="glass card meal"><div class="card-h"><span class="ic">🌅</span><h3>Morgen</h3></div><div class="ml"><span class="ml-e">🎉</span><div><b>Samstag, keine Schule</b><small>10:00 Oma kommt zu Besuch · Mittags Pizza 🍕</small></div></div></section>`;
const toastHTML = () => `<div class="toast" role="status"><span class="t" style="--s:'4'"></span><span class="tx"><b>Super! +3 Sterne</b><small>Zimmer aufräumen ist erledigt</small></span><span class="undo">Rückgängig</span></div>`;
const greet = () => EVE ? 'Gute Nacht' : 'Guten Morgen';
const EB = `Freitag, 18. Dezember · ${EVE ? '🌙 2°' : '☁️ 4°'}`;
