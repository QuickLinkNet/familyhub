// Heimkino – Bausteine der Merkliste (nur Referenz, nicht 1:1 Code). Braucht icons.js, aufgaben.js, die Plakate und heimkino-daten.js.
(function () {
  const s = {
    film: '<rect x="3" y="4.5" width="18" height="15" rx="3"/><path d="M7.5 4.5v15M16.5 4.5v15M3 9.5h4.5M3 14.5h4.5M16.5 9.5H21M16.5 14.5H21"/>',
    play: '<path d="M8 5.2v13.6c0 .8.9 1.3 1.6.8l10-6.8c.6-.4.6-1.2 0-1.6l-10-6.8C8.900 4 8 4.400 8 5.200z" fill="currentColor"/>',
    ticket: '<path d="M3 8.500V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v1.500a3.500 3.500 0 0 0 0 7V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1.500a3.500 3.500 0 0 0 0-7z"/><path d="M14.500 5v2.500M14.500 10.800v2.400M14.500 16.500V19"/>',
    pop: '<path d="M5.500 10.500l1.700 10h9.600l1.700-10z"/><path d="M9.800 10.500l.7 10M14.200 10.500l-.7 10"/><path d="M5.500 10.500a2.800 2.800 0 0 1 1.700-5A3 3 0 0 1 12.500 4a3 3 0 0 1 4.700 1.800 2.500 2.500 0 0 1 1.300 4.700"/>',
    tv: '<rect x="3" y="7" width="18" height="12.500" rx="3"/><path d="M8 3l4 4 4-4"/>',
    bulb: '<path d="M9.500 18h5M10.500 21h3"/><path d="M8.800 15.200A6.500 6.500 0 1 1 15.200 15.200c-.6.400-.9 1-.9 1.800H9.700c0-.8-.3-1.400-.9-1.800z"/>',
    chat: '<path d="M4 5.500h16v11H11l-4.500 3.500v-3.500H4z"/>',
    link: '<path d="M10 14l4-4M8.500 11.500l-2 2a3.500 3.500 0 0 0 5 5l2-2M15.500 12.500l2-2a3.500 3.500 0 0 0-5-5l-2 2"/>'
  };
  document.write(`<svg width="0" height="0" style="position:absolute">${Object.entries(s).map(([k, d]) => `<symbol id="h-${k}" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</g></symbol>`).join('')}
    <symbol id="h-fl" viewBox="0 0 16 20"><path d="M8.300.6c.6 3-1 4.500-2.700 6.500C3.900 9 2 10.900 2 13.600 2 17.200 4.700 19.600 8 19.600s6-2.300 6-5.900c0-2.500-1.200-4.300-2.300-5.800-.2 1.200-.8 2.100-1.700 2.600C10.600 6.700 10.300 2.800 8.300.6z" fill="currentColor"/></symbol></svg>`);
  window.hi = (n, cls = '') => `<svg class="icon ${cls}" aria-hidden="true"><use href="#h-${n}"/></svg>`;
})();
const ACC = { Jonas: 'clay', Miriam: 'plum' };
const gesicht = (n, cls = '') => `<span class="avatar ${cls}" style="--c:var(--m-${n.toLowerCase()})">${n[0]}</span>`;
const wessen = n => /[sxzß]$/.test(n) ? `${n}’` : `${n}s`;
const pk = (id, wide) => plakat(id, wide);
const mono = '<svg class="fl"><use href="#h-fl"/></svg>';
const flammen = (n, who, cls = '') => `<span class="fls ${cls}" data-acc="${ACC[who]}" role="img" aria-label="${who}: ${n} von 5, ${STUFEN[n]}">${[1, 2, 3, 4, 5].map(i => `<svg class="fl ${i <= n ? 'an' : ''}"><use href="#h-fl"/></svg>`).join('')}</span>`;
// Zehner-Balken: links Jonas, rechts Miriam. Auf einen Blick: wie sehr, und ob beide wollen.
const zehner = (id, cls = '') => { const d = TITEL[id]; return `<span class="z10 ${cls}" role="img" aria-label="Zusammen ${d.j + d.m} von 10. Jonas ${d.j}, Miriam ${d.m}">${[5, 4, 3, 2, 1].map(i => `<i class="${i <= d.j ? 'j' : ''}"></i>`).join('')}<b></b>${[1, 2, 3, 4, 5].map(i => `<i class="${i <= d.m ? 'm' : ''}"></i>`).join('')}</span>`; };
const kante = von => `<span class="von" title="Eingetragen von ${von}">${gesicht(von)}</span>`;

/* ---------- Persönliche Top 10 ---------- */
function zeile(id, i, who) {
  const d = TITEL[id];
  return `<li class="hz" data-go="detail"><span class="nr">${i + 1}</span><span class="mini">${pk(id)}${kante(d.von)}</span><span class="tx"><b>${d.t}</b><small>${info(d)}</small></span>${flammen(lust(id, who), who)}</li>`;
}
function liste(who, art, max = 10) {
  const ids = FOLGE[art][who].slice(0, max), frei = Array.from({ length: max - ids.length }, (_, k) => `<li class="hz frei"><span class="nr">${ids.length + k + 1}</span><span class="mini"></span><span class="tx"><small>Noch frei</small></span></li>`);
  return `<section class="glass lp" data-acc="${ACC[who]}"><header>${gesicht(who, 'lg')}<div><h2>${wessen(who)} Top 10</h2><small>${art === 'Film' ? 'Filme' : 'Serien'}, die am meisten brennen</small></div></header><ol>${ids.map((id, i) => zeile(id, i, who)).join('')}${frei.join('')}</ol></section>`;
}

/* ---------- Leinwand ---------- */
function leinwand(id, o = {}) {
  const d = TITEL[id];
  return `<section class="lw ${o.cls || ''}"><div class="ambi" aria-hidden="true">${pk(id, true)}</div><div class="bild">${pk(id, true)}<div class="tone"></div>
    <span class="tag">${o.tag || `${mono}Platz 1 · Das wollt ihr beide`}</span>${o.play ? `<button class="big-play" aria-label="Trailer abspielen">${hi('play')}</button>` : ''}
    <div class="lt"><div class="lx"><h2>${d.t}</h2><p>${d.genre} · ${d.art === 'Film' ? `${d.jahr} · ${dauer(d.min)}` : `${d.st} Staffeln`} · ${hi('tv')}${d.wo}</p>${o.mitte || ''}<div class="lb">${o.btns || `<a class="btn hell" data-go="kino">${hi('ticket')}Heute Abend schauen</a><a class="btn klar" data-go="detail">${hi('play')}Trailer</a>`}</div></div>
    ${o.ohne ? '' : `<div class="ls"><b>${summe(id)}</b><small>von 10</small>${zehner(id, 'xl')}<span class="wer">${gesicht('Jonas')}${gesicht('Miriam')}</span></div>`}</div></div></section>`;
}
const kachel = (id, n) => `<li class="kc" data-go="detail"><span class="gn" aria-hidden="true">${n}</span><span class="pw">${pk(id)}${kante(TITEL[id].von)}</span><span class="zs">${zehner(id)}<em>${summe(id)}</em></span></li>`;
function gemeinsam(art) {
  const ids = zusammen(art).slice(art === 'Film' ? 1 : 0, 10), von = art === 'Film' ? 2 : 1;
  const plus = `<li class="kc plus" data-go="eintragen"><span class="pw">${ic('plus')}<b>Eintragen</b></span></li>`;
  const frei = art === 'Serie' ? Array.from({ length: 1 }, () => `<li class="kc leer"><span class="gn">9</span><span class="pw"></span></li>`).join('') : '';
  return `<section class="wir"><header><h2>Unsere Top 10</h2><small>Eure Flammen zusammengezählt. Gleichstand? Dann zählt, was ihr <b>beide</b> wollt.</small></header><ol>${ids.map((id, i) => kachel(id, i + von)).join('')}${frei}${plus}</ol></section>`;
}
function weiterschauen() {
  const d = TITEL.nebel.lauf, s = TITEL.spaeti.lauf, punkte = (n, v) => `<span class="ep" role="img" aria-label="Folge ${n} von ${v}">${Array.from({ length: v }, (_, i) => `<i class="${i < n - 1 ? 'ok' : i === n - 1 ? 'jetzt' : ''}"></i>`).join('')}</span>`;
  return leinwand('nebel', { ohne: true, tag: `${hi('play')}Hier geht es weiter`, mitte: `<div class="folge"><b>Staffel ${d.s}, Folge ${d.f}</b><span>„${d.name}“</span>${punkte(d.f, d.von)}</div>`, btns: `<a class="btn hell">${ei('ok')}Folge ${d.f} gesehen</a><span class="schwur">${ei('lock')}Nur zusammen</span>` })
    .replace('</div></section>', `<aside class="neben"><span class="mini">${pk('spaeti')}</span><span class="tx"><b>Späti</b><small>S${s.s} · Folge ${s.f} von ${s.von}</small>${punkte(s.f, s.von)}</span><a class="rund" aria-label="Folge ${s.f} gesehen">${ei('ok')}</a></aside></div></section>`);
}

/* ---------- Rahmen ---------- */
const doodle = '<svg class="doodle" viewBox="0 0 200 24" style="left:-4px;right:-6px;bottom:-12px;width:106%;height:16px;stroke:#c98b6b;stroke-width:3.2"><path d="M4 14c22-8 40-8 58-2s38 7 58 0 40-9 76-2"/></svg>';
const kopf = o => `<header class="top"><div><div class="eyebrow">${ei('lock')}Nur für euch zwei</div><h1 class="display">Unser <em>Heimkino${doodle}</em></h1></div><div class="acts"><button class="eingabe" data-go="eintragen">${ic('search')}<span>Film oder Serie eintippen …</span></button><a class="btn primary kb" data-go="kino">${hi('ticket')}Kinoabend</a></div></header>
  <div class="zeile2"><nav class="tabs" aria-label="Heimkino"><a class="${o.tab === 'liste' ? 'on' : ''}" data-go="filme">Merkliste</a><a class="${o.tab === 'rueck' ? 'on' : ''}" data-go="rueckblick">Rückblick</a></nav><div class="tabs art" role="radiogroup" aria-label="Filme oder Serien"><a class="${o.art === 'Film' ? 'on' : ''}" data-go="${o.tab === 'rueck' ? 'rueckblick' : 'filme'}">${hi('film')}Filme</a><a class="${o.art === 'Serie' ? 'on' : ''}" data-go="${o.tab === 'rueck' ? 'rueckblick' : 'serien'}">${hi('tv')}Serien</a></div><button class="licht" data-licht>${hi('bulb')}${DUNKEL ? 'Licht an' : 'Licht aus'}</button></div>`;
const buehne = art => `${kopf({ tab: 'liste', art })}<div class="buehne">${liste('Jonas', art)}<div class="mitte">${art === 'Film' ? leinwand(zusammen('Film')[0]) : weiterschauen()}${gemeinsam(art)}</div>${liste('Miriam', art)}</div>`;
const DUNKEL = Q.get('theme') === 'dark';
document.addEventListener('click', e => {
  const go = e.target.closest('[data-go]'), li = e.target.closest('[data-licht]'), p = new URLSearchParams(location.search);
  if (go) p.set('screen', go.dataset.go); else if (li) DUNKEL ? p.delete('theme') : p.set('theme', 'dark'); else return;
  location.search = p;
});
