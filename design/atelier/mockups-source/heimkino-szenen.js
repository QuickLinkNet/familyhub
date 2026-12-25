// Heimkino – Detail, Eintragen, Kinoabend-Treffer (nur Referenz, nicht 1:1 Code). Braucht heimkino.js.
/* ---------- Detail ---------- */
const drang = (who, id, o = {}) => { const n = lust(id, who); return `<div class="dr" data-acc="${ACC[who]}">${gesicht(who, 'lg')}<div class="dx"><b>${who}</b><span class="dw">${STUFEN[n]}</span></div><div class="dstep" role="radiogroup" aria-label="Wie dringend für ${who}?">${[1, 2, 3, 4, 5].map(i => `<span class="${i <= n ? 'an' : ''}" role="radio" aria-checked="${i === n}" aria-label="${STUFEN[i]}"><svg class="fl"><use href="#h-fl"/></svg></span>`).join('')}</div><small>Platz ${platz(id, who)} bei ${who}</small></div>`; };
const spruch = (who, wann, txt) => `<div class="sprech ${who === 'Jonas' ? '' : 're'}">${gesicht(who)}<div data-acc="${ACC[who]}"><p>${txt}</p><small>${who}, ${wann}</small></div></div>`;
function detail(id) {
  const d = TITEL[id];
  return `<header class="top"><div><a class="zurueck" data-go="filme">${ic('left')}Merkliste</a><h1 class="display klein">${d.t}</h1></div><div class="acts"><a class="btn gross">${ei('ok')}Gesehen</a><a class="btn gross">${ic('cal')}In den Kalender</a><a class="btn primary kb" data-go="kino">${hi('ticket')}Heute Abend schauen</a></div></header>
  <div class="dt"><div class="dl">${leinwand(id, { cls: 'gross', play: true, tag: `${hi('play')}Trailer · 2:14`, btns: ' ', ohne: true }).replace('<div class="lb"> </div>', '').replace('<h2>' + d.t + '</h2>', '')}
    <div class="dz"><section class="glass card"><div class="card-h"><span class="ic">${mono}</span><h3>Wie dringend ist er euch?</h3><span class="spacer"></span><span class="sum10"><b>${summe(id)}</b> von 10</span></div>${drang('Jonas', id)}${drang('Miriam', id)}</section>
    <section class="glass card"><div class="card-h"><span class="ic">${hi('chat')}</span><h3>Gesprächsstoff</h3></div><div class="chat">${spruch('Miriam', 'Sonntag', 'Der Trailer! Ich habe Gänsehaut bis zu den Füßen.')}${spruch('Jonas', 'gestern', 'Ich wette, die Wärterin ist das fehlende Schiff.')}</div><div class="antwort">Etwas dazu sagen …</div></section></div></div>
  <aside class="glass dr2"><div class="dp"><span class="gp">${pk(id)}</span><div><span class="chip neu">Neu 2026</span><h2>${d.t}</h2><p>${d.genre}<br>${dauer(d.min)} · ab 12</p></div></div><p class="hand">${d.txt}</p>
    <h4>Läuft bei</h4><div class="wo"><span class="an">${hi('tv')}<b>Kinoflix</b><small>im Abo</small></span><span>${hi('tv')}<b>Leihen</b><small>ab 3,99 €</small></span></div>
    <h4>Eingetragen von</h4><div class="ein">${gesicht('Miriam')}<b>Miriam</b><small>am 3. Dezember</small></div>
    <h4>Mit dabei</h4><div class="cast">${['Mara Lindgren', 'Tom Petersen', 'Yuna Seidel'].map((n, i) => `<span><i style="--g:${['#7a93ad', '#c98b6b', '#6f9a7e'][i]}">${n.split(' ').map(w => w[0]).join('')}</i>${n}</span>`).join('')}</div>
    <p class="fertig">${ic('clock')}<span>Startet ihr um <b>20:45</b>, seid ihr um <b>22:43</b> fertig.</span></p><footer>Alles hier kam automatisch. Ihr habt nur den Titel getippt.</footer></aside></div>`;
}

/* ---------- Eintragen: ein Feld, der Rest kommt von allein ---------- */
const fund = (o) => `<li class="${o.on ? 'on' : ''} ${o.da ? 'da' : ''}">${o.id ? `<span class="mini">${pk(o.id)}</span>` : `<span class="mini ohne">${hi('film')}</span>`}<span class="tx"><b>${o.t}</b><small>${o.s}</small></span>${o.da ? `<span class="chip ok">${ei('ok')}Schon drauf, Platz ${o.da}</span>` : `<span class="chip">${o.a}</span>`}</li>`;
const funde = () => `<ul class="funde" role="listbox" aria-label="Vorschläge">${fund({ id: 'faehre', t: 'Die <mark>Mond</mark>fähre', s: '2025 · Science-Fiction', a: 'Film', on: 1 })}${fund({ id: 'mond', t: 'Kupfer<mark>mond</mark>', s: '2025 · Sci-Fi-Western', da: zusammen('Film').indexOf('mond') + 1 })}${fund({ t: '<mark>Mond</mark>süchtig in Emden', s: '2023 · 2 Staffeln · Comedy', a: 'Serie' })}${fund({ t: 'Hinter dem <mark>Mond</mark>', s: '2019 · Drama', a: 'Film' })}</ul>`;
const brennt = (n, who = 'Jonas') => `<div class="stufen" data-acc="${ACC[who]}" role="radiogroup" aria-label="Wie dringend ist er dir?">${[1, 2, 3, 4, 5].map(i => `<span class="${i === n ? 'on' : ''} ${i <= n ? 'an' : ''}" role="radio" aria-checked="${i === n}"><svg class="fl" style="--k:${.62 + i * .13}"><use href="#h-fl"/></svg><b>${STUFEN[i]}</b></span>`).join('')}</div>`;
const auto = `<ul class="auto">${['Plakat', 'Handlung', 'Trailer', 'Laufzeit', 'Wo er läuft'].map(t => `<li>${ei('ok')}${t}</li>`).join('')}</ul>`;
function eintragen() {
  const d = TITEL.faehre;
  return `<div class="scrim"></div><section class="glass dlg" role="dialog" aria-modal="true" aria-label="Film oder Serie eintragen"><header><h2>Was wollt ihr gucken?</h2><a class="zu" data-go="filme" aria-label="Schließen">${ei('x')}</a></header>
    <div class="tipp">${ic('search')}<span>mond</span><i class="cur"></i><small>Film oder Serie? Erkennen wir selbst.</small></div>
    <div class="zwei">${funde()}<div class="vor"><div class="vb"><span class="gp">${pk('faehre')}</span><div><h3>${d.t}</h3><p class="me">${d.genre} · ${dauer(d.min)} · ${d.wo}</p><p class="ha">${d.txt}</p>${auto}</div></div>
      <h4>Wie dringend ist er dir?</h4>${brennt(4)}<div class="vf"><span class="frag">${gesicht('Miriam')}Miriam bekommt Bescheid und bewertet selbst</span><a class="btn primary kb" data-go="filme">Auf die Liste</a></div></div></div></section>`;
}

/* ---------- Kinoabend: Treffer ---------- */
const vorhang = '<div class="vh li" aria-hidden="true"></div><div class="vh re" aria-hidden="true"></div><div class="volant" aria-hidden="true"></div>';
const ticket = (id, von, bis) => `<div class="tk"><div class="tkl"><small>Heute im Heimkino</small><b>${TITEL[id].t}</b><span><i>Beginn<strong>${von}</strong></i><i>Ende<strong>${bis}</strong></i><i>Saal<strong>Couch</strong></i></span></div><div class="tkr"><small>Reihe 1</small><b>Platz 1+2</b><svg viewBox="0 0 60 26" aria-hidden="true">${[2, 5, 6, 10, 13, 17, 18, 22, 25, 29, 32, 33, 37, 41, 43, 46, 50, 52, 55].map((x, i) => `<path d="M${x} 0v26" stroke="currentColor" stroke-width="${i % 3 ? 1.2 : 2.4}"/>`).join('')}</svg></div></div>`;
const konfetti = n => { const q = rnd(5); return `<div class="konf" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<u style="left:${f1(i % 2 ? q() * 26 : 74 + q() * 24)}%;top:${f1(q() * 66)}%;background:${['#e7c98a', '#eba985', '#c9a3d6', '#fff', '#9cc4a8'][Math.floor(q() * 5)]};transform:rotate(${Math.floor(q() * 180)}deg)"></u>`).join('')}</div>`; };
function treffer() {
  return `<section class="saal" role="dialog" aria-modal="true" aria-label="Kinoabend: Treffer">${vorhang}<div class="spot"></div>${konfetti(46)}<a class="zu hellz" data-go="filme" aria-label="Schließen">${ei('x')}</a>
    <div class="tr"><p class="ob">Ihr habt beide Ja gesagt</p><h2>Treffer!</h2><div class="trp">${gesicht('Jonas', 'xl')}<span class="gp">${pk('omas')}</span>${gesicht('Miriam', 'xl')}</div>${ticket('omas', '20:45', '22:27')}<div class="trb"><a class="btn hell">${hi('play')}Trailer ansehen</a><a class="btn klar">${ic('cal')}In den Kalender</a><a class="btn klar">${ei('repeat')}Noch mal</a></div></div></section>`;
}
