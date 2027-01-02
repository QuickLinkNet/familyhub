// Wochenplaner – zweite Seite der Tafel (nur Referenz, nicht 1:1 Code). Braucht aufgaben.js + wochenplaner-daten.js.
// ?ansicht=desktop|wand|handy · ?state=ziehen · ?theme=dark
const VIEW = Q.get('ansicht') || 'desktop', ST = Q.get('state') || '', $ = i => document.getElementById(i);
const whoIs = who => (who || ['alle']).map(n => n === 'alle' ? av(null) : av(n)).join('');

/** Ein Magnet: Bild, Farbstreifen mit Text, dazu Uhrzeit und wer dabei ist. `wide` liegt quer, wenn zwei ins Feld müssen. */
function magnet([name, who, time, weekly, secret], form = '') {
  // Überraschung: An der Wand und bei Kindern steht nur ein Fragezeichen, Eltern sehen den Inhalt mit Geschenk.
  const t = secret && VIEW === 'wand' ? 'Überraschung' : name, c = byT(t);
  return `<div class="mt ${form} ${time ? 'has-time' : ''}" data-acc="${c.acc}"><span class="mp" aria-hidden="true">${c.i}</span><b>${t}</b><span class="mm">${time ? `<i>${time}</i>` : ''}${weekly ? ei('repeat') : ''}${secret && VIEW !== 'wand' ? '🎁' : ''}<u>${whoIs(who)}</u></span></div>`;
}
const plain = c => `<div class="mt tiny" data-acc="${c.acc}"><span class="mp" aria-hidden="true">${c.i}</span><b>${c.t}</b></div>`;
const where = (n, d) => { const v = WHERE[n][d]; return v ? `<div class="wo" data-acc="${M[n].acc}">${v}</div>` : '<div class="wo no"></div>'; };
const cls = d => (d === TODAY ? 'td' : d < TODAY ? 'past' : '');

function planHTML() {
  const head = DAYS.map((n, d) => `<div class="dh ${cls(d)}" style="grid-column:${d + 2}"><b>${n}</b><span>${d === TODAY ? 'heute' : 14 + d + '.'}</span><em>${WEATHER[d][0]} ${WEATHER[d][1]}°</em></div>`).join('');
  const rib = RIBBONS.map(([d, len, i, t, acc], n) => `<div class="rb" data-acc="${acc}" style="grid-column:${d + 2} / span ${len};grid-row:${n === 3 ? 2 : 1}">${i} ${t}</div>`).join('');
  const people = Object.keys(WHERE).map(n => `<div class="wl">${av(n)}<b>${n}</b></div>${DAYS.map((_, d) => where(n, d)).join('')}`).join('');
  const bands = PARTS.map(([p, i], b) => `<div class="bl"><span>${i}</span><b>${p}</b></div>${PLAN.map((day, d) => {
    const drop = ST === 'ziehen' && d === 5 && b === 1, list = day[b];
    return `<div class="fe ${cls(d)} ${drop ? 'drop' : ''} ${list.length > 1 ? 'two' : ''}">${drop ? `${ic('plus')}<small>Samstag<br>Nachmittag</small>` : list.map(m => magnet(m, list.length > 1 ? 'wide' : 'big')).join('')}</div>`;
  }).join('')}`).join('');
  return `<div class="g7 heads"><span></span>${head}</div><div class="g7 ribs">${rib}</div><div class="g7 where">${people}</div><div class="g7 bands">${bands}</div>`;
}

const FREI = ['Spielplatz', 'Malen', 'Basteln', 'Schwimmen', 'Zoo', 'Backen', 'Eis essen', 'Bücherei', 'Filmabend', 'Spieleabend', 'Kino', 'Park', 'Wandern', 'Wald', 'Ausflug', 'Picknick', 'Zirkus', 'Theater', 'Museum', 'Minigolf', 'Kochen'];
const groupsHTML = on => `<div class="gr" role="radiogroup" aria-label="Gruppe">${GROUPS.map(g => `<span data-acc="${g.acc}" class="${g.k === on ? 'on' : ''}" role="radio" aria-checked="${g.k === on}" title="${g.t}">${g.i}</span>`).join('')}</div>`;
const deckHTML = (n, skip) => `<div class="deck">${FREI.slice(0, n).map(t => t === skip ? '<div class="gap"></div>' : plain(byT(t))).join('')}</div>`;
const trayHTML = () => `<aside class="glass tray"><div class="card-h"><span class="ic">🧲</span><h3>Magnete</h3><span class="spacer"></span><em>${CARDS.length}</em></div><div class="sf">${ic('search')}Magnet suchen</div>${groupsHTML('freizeit')}<h4>Freizeit <small>${CARDS.filter(c => c.g === 'freizeit').length}</small></h4>${deckHTML(18, ST === 'ziehen' ? 'Schwimmen' : '')}<span class="btn wide">${ic('plus')}Eigenen Magneten machen</span></aside>`;
const sides = `<div class="seg" role="radiogroup" aria-label="Seite der Tafel"><span role="radio" aria-checked="false">⭐ Aufgaben</span><span class="on" role="radio" aria-checked="true">🧲 Woche</span></div>`;
const title = `<h1 class="display">Unsere <em>Woche<svg class="doodle" viewBox="0 0 200 24" style="left:-4px;right:-6px;bottom:-12px;width:106%;height:16px;stroke:#c98b6b;stroke-width:3.2"><path d="M4 14c22-8 40-8 58-2s38 7 58 0 40-9 76-2"/></svg></em></h1>`;
const week = '14. bis 20. Dezember';

function bigScreen() {
  const wall = VIEW === 'wand';
  $('me').innerHTML = `${av('Miriam')}<div><b>Miriam</b><span>${M.Miriam.role}</span></div>`;
  $('main').innerHTML = `<header class="top"><div><div class="eyebrow">Tafel · ${week}</div>${title}</div><div class="acts">${sides}<span class="btn week">${ic('left')}${wall ? '' : 'Diese Woche'}${ic('right')}</span></div></header><div class="bd"><section class="glass plan" aria-label="Wochenplaner">${planHTML()}</section>${wall ? '' : trayHTML()}</div>`;
  if (ST === 'ziehen') document.body.insertAdjacentHTML('beforeend', `<div class="fly">${plain(byT('Schwimmen'))}</div>`);
}
