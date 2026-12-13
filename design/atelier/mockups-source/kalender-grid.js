// Kalender – Ansichten (Woche/5 Tage, Monat, Zeitleiste) für kalender*.html · braucht kalender.js
const cnt = d => EV.filter(e => e.d === d).length;

// Wochen-/Mehrtagesraster · idx = Tage (0 = Mo) · opts: { gut, pop, hov, h0, h1 }
function weekGrid(el, idx, opts = {}) {
  const G = opts.gut ?? 58, n = idx.length, h0 = opts.h0 ?? H0, h1 = opts.h1 ?? H1;
  const colX = i => `calc(${G}px + (100% - ${G}px) * ${i} / ${n})`, colW = k => `calc((100% - ${G}px) * ${k} / ${n})`;
  const Y = h => `${((h - h0) / (h1 - h0)) * 100}%`;
  el.style.setProperty('--gut', `${G}px`);
  el.innerHTML = `<div class="wk" style="grid-template-columns:${G}px repeat(${n},minmax(0,1fr))"><div></div>${idx.map(i => { const [w, d] = DAYS[i];
    return `<div class="dh ${i === TODAY ? 'today' : ''}"><small>${w}</small><b class="num">${d}</b><span class="cnt">${i === TODAY ? 'heute · ' : ''}${cnt(i)}</span></div>`; }).join('')}</div>
    <div class="ad"><span class="gut">ganztägig</span>${ALLDAY.filter(a => a.d1 >= idx[0] && a.d0 <= idx[n - 1]).map(a => {
      const d0 = Math.max(a.d0, idx[0]) - idx[0], d1 = Math.min(a.d1, idx[n - 1]) - idx[0];
      const acc = a.who.length ? M[a.who[0]].acc : CALS.find(c => c.id === a.cal).acc;
      return `<span class="adb" data-acc="${acc}" style="left:calc(${colX(d0)} + 4px);width:calc(${colW(d1 - d0 + 1)} - 8px);top:${6 + a.lane * 32}px">${a.cake ? ei('cake') : ''}${a.t}${a.who.map(p => av(p)).join('')}</span>`;
    }).join('')}</div><div class="grid"></div>`;
  let h = '';
  for (let t = h0 + 1; t < h1; t++) h += `<div class="hr" style="top:${Y(t)}"></div><span class="gut hl num" style="top:${Y(t)}">${hm(t)}</span>`;
  idx.forEach((d, i) => h += `<div class="col ${d > 4 ? 'we' : ''} ${d === TODAY ? 'today' : ''}" style="left:${colX(i)};width:${colW(1)}"></div>`);
  const ti = idx.indexOf(TODAY);
  if (ti > -1) h += `<div class="past" style="left:${colX(ti)};width:${colW(1)};height:${Y(NOW)}"></div>`;
  idx.forEach((d, i) => layout(EV.filter(e => e.d === d && e.e > h0 && e.s < h1)).forEach(e => {
    const dur = e.e - e.s, ro = e.cal === 'schule', done = d < TODAY || (d === TODAY && e.e <= NOW);
    const cls = [dur < 1 ? 'one' : '', done ? 'done' : '', e.priv && KID ? 'busy' : '', ro ? 'ro' : '', opts.pop && e.pop ? 'sel' : '', dur >= 2 ? 'wrap' : '', opts.hov === e.t ? 'hov' : ''].join(' ');
    const w = `(${colW(1)} - 8px) / ${e.cols}`;
    h += `<div class="ce ${cls}" data-acc="${accOf(e)}" style="top:calc(${Y(e.s)} + 2px);height:calc(${Y(e.e)} - ${Y(e.s)} - 4px);left:calc(${colX(i)} + 4px + ${w} * ${e.col});width:calc(${w} - 3px)">
      ${rail(e)}<b class="t">${evTitle(e)}</b><small class="num">${dur < 1 ? hm(e.s) : `${hm(e.s)} – ${hm(e.e)}`}</small>
      ${dur >= 1.5 && e.loc && !(e.priv && KID) ? `<small>${e.loc}</small>` : ''}
      ${dur >= 2 && evWho(e).length > 1 ? `<span class="ft">${avs(e.who)}</span>` : ''}</div>`;
  }));
  if (ti > -1) h += `<div class="now-x" style="left:${colX(0)};width:${colW(n)};top:${Y(NOW)}"></div><div class="now" style="left:${colX(ti)};width:${colW(1)};top:${Y(NOW)}"></div><span class="now-l num" style="top:${Y(NOW)}">15:42</span>`;
  el.querySelector('.grid').innerHTML = h;
  return { colX, colW, Y };
}

// Monat · Zellen mit bis zu 3 Terminen + „+n weitere“
function monthHTML(opts = {}) {
  const max = opts.max ?? 3, extra = { 3: ['Laternenbasteln'], 15: ['Elternsprechtag'], 18: ['Weihnachtsfeier Kita', 'Firmenfeier'], 22: ['Ferienbeginn'], 24: ['Heiligabend bei Oma'], 25: ['1. Weihnachtstag'], 26: ['2. Weihnachtstag'], 31: ['Silvester bei Roths'] };
  let s = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(d => `<small>${d}</small>`).join('');
  const cells = [[30, 1]].concat(Array.from({ length: 31 }, (_, i) => [i + 1, 0])).concat([[1, 1], [2, 1], [3, 1]]);
  cells.forEach(([d, o], k) => {
    const wi = d - 7, inW = !o && wi >= 0 && wi < 7;
    const list = inW ? EV.filter(e => e.d === wi).map(e => ({ t: e.priv && KID ? 'Privater Termin' : e.t, acc: accOf(e), s: hm(e.s) })) : (!o && extra[d] ? extra[d].map((t, j) => ({ t, acc: ['sage', 'dove', 'plum'][j % 3] })) : []);
    const more = list.length - max;
    s += `<div class="mc ${o ? 'o' : ''} ${!o && d === 9 ? 't' : ''} ${k % 7 > 4 ? 'we' : ''}"><b class="num">${d}</b>${list.slice(0, more > 0 ? max - 1 : max).map(e => `<span class="me" data-acc="${e.acc}">${e.s ? `<i class="num">${e.s}</i>` : ''}${e.t}</span>`).join('')}${more > 0 ? `<span class="more">+${more + 1} weitere</span>` : ''}</div>`;
  });
  return `<div class="mg">${s}</div>`;
}

// Zeitleiste · ein Tag, eine Spalte je Person (Termin mehrerer Personen steht in jeder ihrer Spalten, Termin ohne Person über alle)
function personGrid(el, day = TODAY, opts = {}) {
  const G = opts.gut ?? 58, P = ALL, n = P.length, h0 = opts.h0 ?? H0, h1 = opts.h1 ?? H1;
  const colX = i => `calc(${G}px + (100% - ${G}px) * ${i} / ${n})`, colW = k => `calc((100% - ${G}px) * ${k} / ${n})`;
  const Y = h => `${((h - h0) / (h1 - h0)) * 100}%`, evs = EV.filter(e => e.d === day && e.e > h0 && e.s < h1);
  const own = e => { const o = CALS.find(c => c.id === e.cal).own; return evWho(e).length ? evWho(e) : o ? [o] : []; }; // Personen, sonst ownerMember
  el.innerHTML = `<div class="wk" style="grid-template-columns:${G}px repeat(${n},minmax(0,1fr))"><div></div>${P.map(p => {
    const k = evs.filter(e => own(e).includes(p)).length;
    return `<div class="dh ph-h" data-acc="${M[p].acc}">${av(p)}<b class="pn">${p}</b><span class="cnt">${k || 'frei'}</span></div>`; }).join('')}</div>
    <div class="ad"><span class="gut">ganztägig</span>${ALLDAY.filter(a => a.d0 <= day && a.d1 >= day).map(a => {
      const cols = a.who.length ? a.who.map(p => P.indexOf(p)) : [0, n - 1], c0 = Math.min(...cols), c1 = Math.max(...cols);
      const acc = a.who.length ? M[a.who[0]].acc : CALS.find(c => c.id === a.cal).acc;
      return `<span class="adb" data-acc="${acc}" style="left:calc(${colX(c0)} + 4px);width:calc(${colW(c1 - c0 + 1)} - 8px);top:${6 + a.lane * 32}px">${a.cake ? ei('cake') : ''}${a.t}</span>`;
    }).join('')}</div><div class="grid"></div>`;
  let h = '';
  for (let t = h0 + 1; t < h1; t++) h += `<div class="hr" style="top:${Y(t)}"></div><span class="gut hl num" style="top:${Y(t)}">${hm(t)}</span>`;
  P.forEach((p, i) => h += `<div class="col ${day === TODAY ? 'today' : ''}" style="left:${colX(i)};width:${colW(1)}"></div>`);
  if (day === TODAY) h += `<div class="past" style="left:${colX(0)};width:${colW(n)};height:${Y(NOW)}"></div>`;
  P.forEach((p, i) => layout(evs.filter(e => own(e).includes(p))).forEach(e => {
    const dur = e.e - e.s, done = day < TODAY || (day === TODAY && e.e <= NOW), w = `(${colW(1)} - 8px) / ${e.cols}`;
    h += `<div class="ce ${dur < 1 ? 'one' : ''} ${done ? 'done' : ''} ${dur >= 2 ? 'wrap' : ''} ${e.priv && KID ? 'busy' : ''}" data-acc="${M[p].acc}" style="top:calc(${Y(e.s)} + 2px);height:calc(${Y(e.e)} - ${Y(e.s)} - 4px);left:calc(${colX(i)} + 4px + ${w} * ${e.col});width:calc(${w} - 3px)">
      <i class="rl"></i><b class="t">${evTitle(e)}</b><small class="num">${hm(e.s)} – ${hm(e.e)}</small>${dur >= 1.5 && evWho(e).length > 1 ? `<small>mit ${e.who.filter(x => x !== p).join(', ')}</small>` : ''}</div>`;
  }));
  evs.filter(e => !own(e).length).forEach(e => h += `<div class="ce band ${e.priv && KID ? 'busy' : ''} ${day === TODAY && e.e <= NOW ? 'done' : ''}" data-acc="${accOf(e)}" style="top:calc(${Y(e.s)} + 2px);height:calc(${Y(e.e)} - ${Y(e.s)} - 4px);left:calc(${colX(0)} + 4px);width:calc(${colW(n)} - 8px)"><i class="rl"></i><b class="t">${evTitle(e)}</b><small class="num">${hm(e.s)} – ${hm(e.e)} · für alle</small></div>`);
  if (day === TODAY) h += `<div class="now" style="left:${colX(0)};width:${colW(n)};top:${Y(NOW)}"></div><span class="now-l num" style="top:${Y(NOW)}">15:42</span>`;
  el.querySelector('.grid').innerHTML = h;
}
