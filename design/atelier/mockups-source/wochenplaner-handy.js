// Wochenplaner am Handy: Woche, Magnet aussuchen, anheften (nur Referenz). Drei Handys nebeneinander.
const bar = `<nav class="tabbar glass" aria-label="Hauptmenü"><a>${ic('grid')}Heute</a><a>${ic('cal')}Kalender</a><span class="plus">${ic('plus')}</span><a>${ic('check')}Aufgaben</a><a class="on">${ic('more')}Mehr</a></nav>`;
const phone = (body, sheet = '') => `<div class="phone"><div class="scene"><div class="window"></div><div class="blob lamp"></div><div class="sofa"></div><div class="blob plant"></div></div><div class="status">9:41</div><div class="wrap">${body}</div>${sheet ? `<div class="scrim"></div><section class="sheet" role="dialog">${sheet}</section>` : bar}</div>`;

const strip = `<div class="wkst">${DAYS.map((n, d) => `<span class="${d === TODAY ? 'on' : ''}"><small>${n}</small><b>${14 + d}</b><i>${WEATHER[d][0]}</i></span>`).join('')}</div>`;
function dayHTML(d, label) {
  const people = Object.keys(WHERE).filter(n => WHERE[n][d]).map(n => `<span class="wo" data-acc="${M[n].acc}">${av(n)}${WHERE[n][d]}</span>`).join('');
  const ribs = RIBBONS.filter(r => d >= r[0] && d < r[0] + r[1]).map(r => `<span class="rb" data-acc="${r[4]}">${r[2]} ${r[3]}</span>`).join('');
  const bands = PARTS.map(([p, i], b) => PLAN[d][b].map(m => `<div class="pz"><small>${i} ${p}</small>${magnet(m, 'big')}</div>`).join('')).join('');
  return `<section class="day"><header><h2>${label}<small>${LONG[d]}, ${14 + d}.</small></h2><em>${WEATHER[d][0]} ${WEATHER[d][1]}°</em></header>${ribs ? `<div class="rs">${ribs}</div>` : ''}${people ? `<div class="ps">${people}</div>` : ''}<div class="ms">${bands}<div class="pz"><small>&nbsp;</small><div class="addm">${ic('plus')}Magnet</div></div></div></section>`;
}
const home = `<div><div class="eyebrow">Tafel · ${week}</div>${title}</div>${sides}${strip}${dayHTML(4, 'Heute')}${dayHTML(5, 'Morgen')}`;

const pick = `<i class="grip"></i><div class="sh"><div><div class="eyebrow">Samstag</div><h2>Welcher Magnet?</h2></div><span class="cl">${ei('x')}</span></div><div class="sf">${ic('search')}Magnet suchen</div>${groupsHTML('freizeit')}<h4>Freizeit <small>${CARDS.filter(c => c.g === 'freizeit').length}</small></h4>${deckHTML(16)}<span class="btn wide">${ic('plus')}Eigenen Magneten machen</span>`;

const pc = (n, on) => `<span class="opt ${on ? 'on' : ''}">${n === 'Alle' ? av(null) : av(n)}${n}</span>`;
const ck = (t, on) => `<span class="opt ${on ? 'on' : ''}">${t}</span>`;
const sw = (i, t, s, on) => `<div class="sw"><span class="e">${i}</span><div><b>${t}</b><small>${s}</small></div><u class="${on ? 'on' : ''}"></u></div>`;
const pin = `<i class="grip"></i><div class="sh"><div><div class="eyebrow">Freizeit</div><h2>Schwimmen</h2></div><span class="cl">${ei('x')}</span></div>
  <div class="pv">${plain(byT('Schwimmen'))}</div>
  <h4>Wer ist dabei?</h4><div class="opts">${pc('Alle', 1)}${['Jonas', 'Miriam', 'Paul', 'Lina', 'Ida'].map(n => pc(n)).join('')}</div>
  <h4>Welcher Tag?</h4><div class="opts d7">${DAYS.map((d, i) => ck(d, i === 5)).join('')}</div>
  <h4>Wann?</h4><div class="opts d2">${ck('🌅 Vormittag')}${ck('☀️ Nachmittag', 1)}${ck('🌙 Abend')}${ck('🕒 Uhrzeit')}</div>
  ${sw('🔁', 'Jede Woche', 'Hängt dann immer am Samstag')}${sw('🎁', 'Überraschung', 'Kinder sehen nur ein Fragezeichen', 1)}
  <span class="btn primary wide">🧲 Anheften</span>`;
const phonesHTML = () => phone(home) + phone(home, pick) + phone(home, pin);
