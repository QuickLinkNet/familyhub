// Schule – Stundenplan, Einträge, Morgen-Karte für schule*.html · braucht schule.js
const tagHTML = (it, short) => it.ty === 'TEST' ? `<span class="tg te">${ei('test')}Test</span>`
  : `<span class="tg ${it.due < 9 && !it.done ? 'late' : 'ha'}">${ei('book')}${short ? 'HA' : 'Hausaufgabe'}</span>`;

// Wochenstundenplan Mo–Fr · Zeitachse proportional · opts: { gut, edit, sel, short, kid }
function planGrid(el, opts = {}) {
  const k = opts.kid || SEL, L = TT[k], G = opts.gut ?? 64;
  const h0 = Math.min(...L.map(l => l.s)) - .25, h1 = Math.max(...L.map(l => l.e)) + .25;
  const colX = i => `calc(${G}px + (100% - ${G}px) * ${i} / 5)`, colW = `calc((100% - ${G}px) / 5)`;
  const Y = h => `${((h - h0) / (h1 - h0)) * 100}%`;
  const its = open(k);
  el.innerHTML = `<div class="wk" style="grid-template-columns:${G}px repeat(5,minmax(0,1fr))"><div></div>${DAYS.map(([w, , d], i) => {
    const n = L.filter(l => l.d === i).length;
    return `<div class="dh ${i === TODAY ? 'today' : ''}"><small>${w}</small><b class="num">${d}</b><span class="cnt">${i === TODAY ? 'heute' : `${n} Std.`}</span></div>`; }).join('')}</div><div class="pg"></div>`;
  let h = '';
  DAYS.forEach((_, i) => h += `<div class="col ${i === TODAY ? 'today' : ''}" style="left:${colX(i)};width:${colW}"></div>`);
  // Pausen = Lücken ≥ 15 Min. zwischen Stunden des Tages mit den meisten Stunden
  const ref = L.filter(l => l.d === L.reduce((a, b) => L.filter(x => x.d === b.d).length > L.filter(x => x.d === a).length ? b.d : a, 0)).sort((a, b) => a.s - b.s);
  ref.forEach((l, j) => { const nx = ref[j + 1]; if (nx && nx.s - l.e >= .25) h += `<div class="brk" style="left:${G}px;right:0;top:${Y(l.e)};height:calc(${Y(nx.s)} - ${Y(l.e)})">${nx.s - l.e >= .5 ? 'Mittag' : 'Pause'}</div>`; });
  ref.forEach((l, j) => h += `<span class="pn" style="width:${G}px;top:calc(${Y(l.s)} + 4px)"><b class="num">${j + 1}.</b><small class="num">${hm(l.s)}</small></span>`);
  L.forEach(l => {
    const due = its.filter(it => it.sub === l.sub && it.due === DAYS[l.d][2]);
    const first = L.filter(x => x.d === l.d && x.sub === l.sub)[0] === l, done = l.d < TODAY || (l.d === TODAY && l.e <= NOW);
    const cls = [done ? 'done' : '', opts.edit ? 'ed' : '', opts.sel && opts.sel[0] === l.d && opts.sel[1] === l.sub && first ? 'sel' : ''].join(' ');
    h += `<div class="ls ${cls}" data-acc="${subAcc(l.sub)}" style="top:calc(${Y(l.s)} + 2px);height:calc(${Y(l.e)} - ${Y(l.s)} - 4px);left:calc(${colX(l.d)} + 5px);width:calc(${colW} - 10px)">
      <b>${l.sub}</b><small class="num">${opts.short ? l.room : `${hm(l.s)} – ${hm(l.e)} · ${l.room}`}</small>${opts.short || !l.tea ? '' : `<small>${l.tea}</small>`}
      ${first && due.length && !opts.edit ? `<span class="tg-w" style="position:absolute;right:7px;bottom:7px;display:flex;gap:4px">${due.map(it => tagHTML(it, true)).join('')}</span>` : ''}
      ${opts.edit ? `<span class="pen" aria-label="${l.sub} bearbeiten">${ei('edit')}</span>` : ''}</div>`;
  });
  if (opts.edit) DAYS.forEach((_, i) => { const last = Math.max(...L.filter(l => l.d === i).map(l => l.e)); const nx = P.find(p => p[0] >= last);
    if (nx && nx[1] <= h1) h += `<div class="slot" style="top:calc(${Y(nx[0])} + 2px);height:calc(${Y(nx[1])} - ${Y(nx[0])} - 4px);left:calc(${colX(i)} + 5px);width:calc(${colW} - 10px)">${ic('plus')}Stunde</div>`; });
  el.querySelector('.pg').innerHTML = h;
  return { colX, Y };
}

// Eintragszeile · opts: { hover, focus, pend, ro }
function itemHTML(it, opts = {}) {
  const late = !it.done && it.due < 9, soon = !it.done && (it.due === 9 || it.due === 10), mine = canItem(it.kid) && !opts.ro;
  return `<div class="it ${late ? 'late' : ''} ${it.ty === 'TEST' && !it.done ? 'test' : ''} ${it.done ? 'done' : ''} ${opts.hover ? 'hover' : ''} ${opts.focus ? 'focus' : ''} ${opts.pend ? 'pend' : ''}">
    <span class="ck ${it.done || opts.pend ? 'on' : ''} ${mine ? '' : 'ro'}" role="checkbox" aria-checked="${!!it.done}" data-acc="${M[it.kid].acc}"></span>
    <div class="it-tx"><b>${it.t}</b>${it.desc && !opts.compact ? `<p>${it.desc}</p>` : ''}
      <div class="it-m">${tagHTML(it)}<span class="sj" data-acc="${subAcc(it.sub)}">${it.sub}</span><span class="due num ${late ? 'late' : soon ? 'soon' : ''}">${late ? 'überfällig · ' : it.ty === 'TEST' ? 'am ' : 'bis '}${dueTxt(it.due)}</span></div></div>
    ${mine ? `<span class="acts"><span class="si-b" aria-label="Bearbeiten">${ei('edit')}</span><span class="si-b dz" aria-label="Löschen">${ei('trash')}</span></span>` : `<svg class="icon lk"><use href="#e-lock"/></svg>`}</div>`;
}

// Gruppiert: Überfällig · Morgen · Diese Woche · Später · Erledigt (max. 3)
function itemsHTML(opts = {}) {
  const k = opts.kid || SEL, o = open(k), g = [['Überfällig', o.filter(i => i.due < 9)], ['Heute', o.filter(i => i.due === 9)], ['Morgen · Donnerstag', o.filter(i => i.due === 10)],
    ['Diese Woche', o.filter(i => i.due > 10 && i.due <= 13)], ['Später', o.filter(i => i.due > 13)]].filter(x => x[1].length);
  const done = IT.filter(i => i.kid === k && i.done);
  let s = g.map(([t, l]) => `<div class="sec-h">${t}<em>${l.length}</em></div><div class="its">${l.map(it => itemHTML(it, { hover: opts.hover === it.id, focus: opts.focus === it.id, pend: opts.pend === it.id, compact: opts.compact })).join('')}</div>`).join('<div style="height:8px"></div>');
  if (!g.length) s = `<div class="empty"><span class="em">🎒</span><b>Alles erledigt.</b><p>Der Kopf ist frei – keine offenen Hausaufgaben oder Tests.</p></div>`;
  if (done.length && opts.done === 'row') s += `<div style="height:8px"></div><div class="more">${ei('ok')}Erledigt · ${done.length} in den letzten 7 Tagen${ic('right')}</div>`;
  else if (done.length && opts.done !== false) s += `<div style="height:12px"></div><div class="sec-h">Erledigt<em>${done.length}</em><span class="r">letzte 7 Tage</span></div><div class="its">${done.slice(0, opts.doneMax ?? 3).map(it => itemHTML(it, { compact: 1 })).join('')}</div>`;
  return s;
}

// Morgen-Karte: nächster Schultag (Fr → Mo), Fächer + was fällig ist · nur Frontend-Ableitung
function morgenHTML(opts = {}) {
  const k = opts.kid || SEL, L = TT[k].filter(l => l.d === 3), due = open(k).filter(i => i.due === 10);
  if (!TT[k].length) return `<div class="ember mo free"><div class="eyebrow">Morgen · Donnerstag, 10. Dez</div><h3>Noch kein Stundenplan</h3><div class="mz">${ei('bag')}Für ${k} ist kein Unterricht eingetragen.</div></div>`;
  const subs = [...new Set(L.map(l => l.sub))];
  return `<div class="ember mo"><div class="eyebrow">In den Ranzen · morgen</div><h3>Donnerstag, 10. Dez</h3>
    <div class="mz num">${ic('clock')}${hm(L[0].s)} – ${hm(L[L.length - 1].e)} · ${L.length} Stunden</div>
    <div class="sbs">${subs.map(s => `<span class="sb" data-acc="${subAcc(s)}">${s}</span>`).join('')}</div>
    ${due.length ? `<div class="dl ${opts.two ? 'two' : ''}">${due.map(it => `<div class="dr ${it.ty === 'TEST' ? 'te' : ''}">${ei(it.ty === 'TEST' ? 'test' : 'book')}<div>${it.ty === 'TEST' ? 'Test' : 'Abgeben'}: ${it.sub}<small>${it.t}</small></div></div>`).join('')}</div>` : ''}
    ${!opts.foot ? '' : `<div class="fr">${ei('bag')}Fächer laut Stundenplan · Einträge mit Frist morgen</div>`}</div>`;
}

const kidChips = (cnt = true) => KIDS.map(n => `<span class="wf ${n === SEL ? 'on' : ''}" role="radio" aria-checked="${n === SEL}">${av(n)}${n}${n === ME ? ' <i>(ich)</i>' : ''}${cnt && open(n).length ? `<em>${open(n).length}</em>` : ''}</span>`).join('');
