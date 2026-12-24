// Die Tafel – Karten × Wochentage mit Magneten je Kind (nur Referenz, nicht 1:1 Code). Braucht aufgaben.js + kartenkasten-daten.js.
// ?ansicht=desktop|wand|handy · ?state=stern|anheften|ziel · ?as=paul (Kind) · ?theme=dark
const ST = Q.get('state') || '', KID = Q.get('as') === 'paul', VIEW = Q.get('ansicht') || 'desktop';
const KIDS = ['Paul', 'Lina', 'Ida'], DAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'], TODAY = 4;
const STAR = '<svg class="cst" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500l2.900 6 6.600.9-4.800 4.600 1.200 6.500L12 17.400l-5.900 3.100 1.200-6.500L2.500 9.400l6.600-.9z"/></svg>';

/* Jedes Kind wählt seinen Magneten: Form + eigene Farbe. So bleibt er auch ohne Farbe erkennbar. */
const SHAPES = {
  stern: '<path d="M12 2.600l2.900 5.900 6.500.9-4.700 4.600 1.100 6.500L12 17.400l-5.800 3.100 1.100-6.500L2.600 9.400l6.500-.9z"/>',
  planet: '<circle cx="12" cy="12" r="6.300"/><path d="M2.600 16.200C4.400 18.700 20 11 21.500 7.900" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>',
  blume: '<g><circle cx="12" cy="6.500" r="3.700"/><circle cx="17.300" cy="10.300" r="3.700"/><circle cx="15.300" cy="16.500" r="3.700"/><circle cx="8.700" cy="16.500" r="3.700"/><circle cx="6.700" cy="10.300" r="3.700"/></g><circle cx="12" cy="12" r="2.700" fill="#fffaf0"/>',
  rakete: '<path d="M12 2c4 3 5 7 4.500 12h-9C7 9 8 5 12 2z"/><path d="M7 11l-3.500 5 4 .5zM17 11l3.500 5-4 .5zM9.800 16h4.400L12 22z"/><circle cx="12" cy="9" r="1.900" fill="#fffaf0"/>',
  herz: '<path d="M12 20.500C3 14.500 2.500 9 5 6.300c2.200-2.300 5.400-1.500 7 1.200 1.600-2.700 4.800-3.500 7-1.200 2.500 2.700 2 8.200-7 14.200z"/>',
};
const KID_M = { Paul: { sh: 'stern', have: 42, z: 50, i: '🎬', w: 'Kinoabend' }, Lina: { sh: 'planet', have: 28, z: 40, i: '🍕', w: 'Abendessen aussuchen' }, Ida: { sh: 'blume', have: 13, z: 20, i: '📚', w: 'Extra Vorlesezeit' } };
if (ST === 'stern') KID_M.Paul.have = 43;
if (ST === 'ziel') KID_M.Paul.have = 50;
const mag = (k, c = '', n = 0) => `<span class="mg ${c}" data-acc="${M[k].acc}" style="--r:${(n * 37) % 23 - 11}deg"><svg viewBox="0 0 24 24" aria-hidden="true">${SHAPES[KID_M[k].sh]}</svg></span>`;

/* [Karte, wer, { Kind: Tage erledigt }, Tage an denen sie dran ist] – 'x' erledigt, '.' nicht dran oder leer */
const W = {
  'Selbst anziehen': { Paul: 'xxxxx..', Ida: 'xx.x...' }, 'Ranzen packen': { Paul: 'xxxxx..', Lina: 'xxxxx..' }, 'Zähne putzen abends': { Paul: 'xxxx...', Lina: 'xxxx...', Ida: 'x.xx...' },
  'Hausaufgaben machen': { Paul: 'xx.x...', Lina: 'xxxx...' }, 'Tisch decken': { Lina: 'x.x....', Ida: '.x.xx..' }, 'Haustier füttern': { Paul: 'x.x....', Lina: '.x.x...' },
  'Gemüse essen': { Paul: '.x.x...', Lina: 'xxx....', Ida: 'x......' }, 'Spielzeug aufräumen': { Paul: 'x.x....', Ida: 'xx.x...' },
  'Bitte und Danke sagen': { Paul: 'x.xx...', Lina: '.x.x...', Ida: 'xxx.x..' }, 'Streit friedlich lösen': { Paul: '..x....', Lina: '..xx...' },
};
const WEEKDAYS = ['Ranzen packen', 'Hausaufgaben machen'];
const card = t => byT(t);
const isRule = c => !!gOf(c.g).rule;
const FRESH = 'Haustier füttern';
const strip = (c, x = '') => `<div class="strip" data-acc="${c.acc}"><span class="sp" aria-hidden="true">${c.i}</span><b>${c.t}</b>${x}</div>`;

function cell(t, d, kids) {
  const c = card(t), off = d > 4 && WEEKDAYS.includes(t), r = isRule(c);
  const inner = off ? '' : kids.filter(k => W[t][k]).map((k, n) => {
    if (ST === 'stern' && t === FRESH && k === 'Paul' && d === TODAY) return `<span class="hit">${mag(k, 'new')}<i class="burst">${'<u></u>'.repeat(8)}</i></span>`;
    if (W[t][k][d] === 'x' || (ST === 'ziel' && k === 'Paul' && d === TODAY)) return mag(k, '', d * 3 + n + t.length);
    if (d === TODAY && !(r && KID)) return mag(k, 'open');
    return '';
  }).join('');
  const many = inner.split('class="mg').length > 3;
  return `<div class="ce ${many ? 'many' : ''} ${d === TODAY ? 'td' : ''} ${d > TODAY ? 'fu' : ''}" role="cell">${inner}</div>`;
}
const row = (t, kids) => { const c = card(t); return `<div class="tr" role="row">${strip(c, `<span class="cs">${STAR}${c.st}</span>`)}${DAYS.map((_, d) => cell(t, d, kids)).join('')}</div>`; };
function gridHTML(kids, max = 10) {
  const all = Object.keys(W).filter(t => kids.some(k => W[t][k])), rules = all.filter(t => isRule(card(t))), tasks = all.filter(t => !isRule(card(t))).slice(0, max - rules.length);
  const slot = ST === 'anheften' ? `<div class="tr slot"><div class="drop">${ic('plus')}Loslassen zum Anheften</div>${DAYS.map((_, d) => `<div class="ce ${d === TODAY ? 'td' : ''}"></div>`).join('')}</div>` : '';
  return `<div class="tb" role="table" aria-label="Wochentafel"><div class="tr th" role="row"><div class="lead">${KID ? 'Das mache ich' : 'Das machen wir'}</div>${DAYS.map((d, i) => `<div class="dh ${i === TODAY ? 'td' : ''}" role="columnheader"><b>${d}</b><small>${i === TODAY ? 'heute' : 14 + i + '.'}</small></div>`).join('')}</div>
    ${tasks.map(t => row(t, kids)).join('')}${slot}<div class="tr sep"><div class="lead">💛 Darauf achten wir <small>${KID ? 'Diese Magnete setzen Mama und Papa' : 'Magnete setzen nur die Eltern'}</small></div></div>${rules.map(t => row(t, kids)).join('')}</div>`;
}
/* Kinderschild wie an der echten Tafel: Name, Sterne-Ziel, Belohnung */
const plate = k => { const m = KID_M[k], full = m.have >= m.z; return `<div class="plate ${full ? 'full' : ''}" data-acc="${M[k].acc}">${mag(k, 'xl')}<div class="pt"><b>${k}</b><span class="goal"><i aria-hidden="true">${m.i}</i>${m.w}</span><span class="bar2"><u style="width:${m.have / m.z * 100}%"></u></span></div><div class="pn"><b>${m.have}</b><small>${full ? 'geschafft!' : `von ${m.z}`}</small></div></div>`; };
const TRAY = ['Pflanzen gießen', 'Tisch abräumen', 'Müll rausbringen', 'Zimmer lüften', 'Beim Kochen helfen', 'Wäsche aufhängen', 'Socken sortieren', 'Staubsaugen', 'Post holen', 'Schuhe ordnen'];
const trayHTML = () => `<aside class="glass tray"><div class="card-h"><span class="ic">🗃️</span><h3>Kartenkasten</h3><span class="spacer"></span><em class="cnt0">${CARDS.length}</em></div>
  <p>Karte an die Tafel ziehen oder antippen.</p><div class="dots">${GROUPS.map((g, i) => `<span data-acc="${g.acc}" class="${g.k === 'haushalt' ? 'on' : ''}" title="${g.t}">${g.i}</span>`).join('')}</div>
  <div class="deck">${TRAY.map((t, i) => ST === 'anheften' && !i ? '<div class="gap"></div>' : strip(card(t))).join('')}</div><span class="btn wide">${ic('plus')}Eigene Karte beschriften</span></aside>`;
const pickHTML = () => `<aside class="glass tray kid"><div class="card-h"><span class="ic">🧲</span><h3>Dein Magnet</h3></div><div class="shp" role="radiogroup" aria-label="Dein Magnet">${Object.keys(SHAPES).map(s => `<span class="${s === 'stern' ? 'on' : ''}" role="radio" aria-checked="${s === 'stern'}" aria-label="${s}" data-acc="sage"><svg viewBox="0 0 24 24" aria-hidden="true">${SHAPES[s]}</svg></span>`).join('')}</div>
  <div class="wish"><span aria-hidden="true">🎬</span><b>Kinoabend</b><small>noch ${50 - KID_M.Paul.have} Sterne</small></div><p>Tippe auf einen gestrichelten Kreis, wenn du etwas geschafft hast.</p></aside>`;
const toast = () => `<div class="toast" role="status"><span class="t" style="--s:'6'"></span><span class="tx"><b>Klack! ${KID ? 'Du bekommst' : 'Paul bekommt'} 1 Stern</b><small>Haustier füttern · Freitag</small></span><span class="undo">${ei('undo')}Rückgängig</span></div>`;
const confetti = n => Array.from({ length: n }, (_, i) => `<u style="left:${(i * 61.8 + 7) % 97}%;top:${(i * i * 13 + i * 5) % 92}%;transform:rotate(${i * 41}deg);background:${['#c98b6b', '#d4ad55', '#7a93ad', '#9b7aa6', '#6f9a7e'][i % 5]}"></u>`).join('');
const goalHTML = () => `<div class="scrimd"></div><div class="conf" aria-hidden="true">${confetti(46)}</div><div class="won" role="dialog" aria-modal="true" aria-label="Ziel erreicht"><div class="orb" aria-hidden="true">🎬</div><div class="eyebrow">50 von 50 Sternen</div><h2>${KID ? 'Du hast dein' : 'Paul hat sein'} <em>Ziel</em> erreicht!</h2><p>${KID ? 'Frag Mama und Papa nach deinem <b>Kinoabend</b>.' : 'Als Belohnung gibt es einen <b>Kinoabend</b>.'}</p><div class="wb"><span class="btn">Später</span><span class="btn primary">${KID ? '🎬 Wunsch anfragen' : '🎬 Jetzt einlösen'}</span></div></div>`;
const boardWhoHTML = on => `<div class="who" role="radiogroup" aria-label="Wessen Tafel">${['Alle', ...KIDS].map(k => `<span class="pc ${k === on ? 'on' : ''}" role="radio" aria-checked="${k === on}">${k === 'Alle' ? ic('users') : mag(k, 'sm')}${k}</span>`).join('')}</div>`;
/* Handy: ein Kind, je Karte eine Wochenzeile */
const openToday = (t, k) => t === FRESH && ST === 'stern' ? 0 : W[t][k][TODAY] === 'x' ? 2 : isRule(card(t)) ? 3 : 1; // Offenes zuerst, Regeln zuletzt
const phoneRows = k => Object.keys(W).filter(t => W[t][k]).sort((a, b) => openToday(a, k) - openToday(b, k)).map(t => `<div class="ph" data-acc="${card(t).acc}">${strip(card(t), `<span class="cs">${STAR}${card(t).st}</span>`)}<div class="wk">${DAYS.map((d, i) => `<div class="wd ${i === TODAY ? 'td' : ''}"><small>${d}</small>${cell(t, i, [k])}</div>`).join('')}</div></div>`).join('');
