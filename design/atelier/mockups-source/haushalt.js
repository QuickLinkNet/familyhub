// Haushalt „Unser Zuhause“ – Daten und Bausteine für haushalt*.html (nur Referenz, nicht 1:1 Code)
// ?theme=dark · ?as=paul (Kind) · ?raum=LAUNDRY (Bereich gewählt) · ?state=…
(function () {
  const q = new URLSearchParams(location.search); window.Q = q;
  if (q.get('theme') === 'dark') { document.documentElement.classList.add('dark'); document.write('<link rel="stylesheet" href="dark.css"><style>:root{--x:1}</style>'); }
  const s = {
    edit: '<path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12.5c.1.8.7 1.5 1.6 1.5h6.8c.9 0 1.5-.7 1.6-1.5L18 7M9 7V4.5c0-.3.2-.5.5-.5h5c.3 0 .5.2.5.5V7"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>', ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', down: '<path d="M6 9l6 6 6-6"/>',
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
    repeat: '<path d="M17 3l3 3-3 3"/><path d="M4 11V9.5A3.5 3.5 0 0 1 7.5 6H20"/><path d="M7 21l-3-3 3-3"/><path d="M20 13v1.5a3.5 3.5 0 0 1-3.5 3.5H4"/>',
    CLEANING: '<path d="M5 10h11l-1.2 9.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z"/><path d="M5.5 10a5 5 0 0 1 10 0"/><path d="M19 4v3M17.5 5.500h3M20 10v2M19 11h2"/>',
    TRASH: '<path d="M4.500 7.500h15M9.500 7.500V5h5v2.500M6.500 7.500l1 12a1.500 1.500 0 0 0 1.500 1.500h6a1.500 1.500 0 0 0 1.500-1.500l1-12M10.500 11.500v5.500M13.500 11.500v5.500"/>',
    PLANTS: '<path d="M7.500 15h9l-1 6h-7z"/><path d="M12 15V9M12 10c0-3.500 2.500-5.500 6-5.500 0 3.800-2.300 5.800-6 5.500zM12 12.500C12 9.800 10 8 6.500 8c0 3 2 4.700 5.500 4.500z"/>',
    LAUNDRY: '<rect x="4.500" y="3" width="15" height="18" rx="2.500"/><circle cx="12" cy="13.500" r="4.300"/><path d="M8 6.500h.01M11 6.500h.01M8.200 14.500c1.300-1 2.500-1 3.800 0s2.500 1 3.800 0"/>',
    PETS: '<circle cx="6.500" cy="11" r="1.700"/><circle cx="10" cy="6.500" r="1.700"/><circle cx="14.500" cy="6.500" r="1.700"/><circle cx="17.800" cy="11" r="1.700"/><path d="M12.200 12c-2.700 0-5 2.700-5 5 0 1.600 1.200 2.500 2.500 2.500 1 0 1.600-.5 2.500-.5s1.500.5 2.500.5c1.300 0 2.500-.9 2.500-2.500 0-2.300-2.300-5-5-5z"/>',
    OTHER: '<path d="M14.500 6.500a4 4 0 0 1 5-3.800L17 5.200l1.800 1.800 2.500-2.500a4 4 0 0 1-5.300 5L8 17.500 5.500 20 4 18.500 6.500 16z"/>',
  };
  document.write(`<svg width="0" height="0" style="position:absolute">${Object.entries(s).map(([k, d]) => `<symbol id="e-${k}" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</g></symbol>`).join('')}</svg>`);
  window.ei = (n, cls = '') => `<svg class="icon ${cls}"><use href="#e-${n}"/></svg>`;
})();

const M = { Jonas: { acc: 'clay', role: 'Elternteil · Admin' }, Miriam: { acc: 'plum', role: 'Elternteil' }, Paul: { acc: 'sage', role: 'Kind' }, Lina: { acc: 'dove', role: 'Kind' }, Ida: { acc: 'butter', role: 'Kind' } };
const av = (n, size = '') => `<span class="avatar ${size}" data-acc="${M[n].acc}" style="--c:var(--av)" aria-hidden="true">${n[0]}</span>`;
const KID = Q.get('as') === 'paul', ME = KID ? 'Paul' : 'Jonas', ST = Q.get('state') || '', RAUM = Q.get('raum') || '';
const CAT = { LAUNDRY: 'Wäsche', PETS: 'Tiere', CLEANING: 'Putzen', PLANTS: 'Pflanzen', TRASH: 'Müll', OTHER: 'Sonstiges' };
// d = Tag im Dezember (32+ = Januar). Heute = Mi 9.
let C = [
  { id: 1, t: 'Bad putzen', d: 8, c: 'CLEANING', who: 'Miriam', r: 'Wöchentlich', x: 'Waschbecken, Dusche und Spiegel' },
  { id: 2, t: 'Biomüll rausbringen', d: 9, c: 'TRASH', who: 'Paul', r: 'Wöchentlich' },
  { id: 3, t: 'Wäsche zusammenlegen', d: 9, c: 'LAUNDRY', who: 'Jonas', r: 'Wöchentlich' },
  { id: 4, t: 'Katzenklo sauber machen', d: 9, c: 'PETS', who: 'Lina', r: 'Täglich' },
  { id: 5, t: 'Katze füttern', d: 9, c: 'PETS', who: 'Ida', r: 'Täglich', x: 'Abends eine halbe Dose' },
  { id: 6, t: 'Gelbe Säcke rausstellen', d: 10, c: 'TRASH', who: 'Jonas', r: 'Alle zwei Wochen' },
  { id: 7, t: 'Zimmerpflanzen gießen', d: 11, c: 'PLANTS', who: 'Ida', r: 'Wöchentlich' },
  { id: 8, t: 'Wohnzimmer saugen', d: 12, c: 'CLEANING', who: 'Lina', r: 'Wöchentlich' },
  { id: 9, t: 'Bettwäsche wechseln', d: 12, c: 'LAUNDRY', who: 'Miriam', r: 'Alle zwei Wochen' },
  { id: 10, t: 'Restmüll an die Straße', d: 14, c: 'TRASH', who: 'Paul', r: 'Alle zwei Wochen' },
  { id: 11, t: 'Spülmaschinen-Filter reinigen', d: 18, c: 'OTHER', who: 'Jonas', r: 'Monatlich' },
  { id: 12, t: 'Rauchmelder testen', d: 33, c: 'OTHER', who: 'Jonas', r: 'Monatlich' },
];
if (ST === 'done') C.forEach(c => { if (c.d <= 9) c.d += c.r === 'Täglich' ? 1 : 7; });
if (ST === 'empty') C = [];
C.sort((a, b) => a.d - b.d);
const DONE = [['Altglas wegbringen', 'Miriam', 'heute 11:20'], ['Katzenklo sauber machen', 'Lina', 'gestern 18:05'], ['Katze füttern', 'Ida', 'gestern 17:40'], ['Herd gründlich putzen', 'Jonas', 'Mo 20:15'], ['Wohnzimmer saugen', 'Lina', 'Sa 10:30']];
const WD = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'], wd = d => WD[(d - 7 + 70) % 7];
const inR = c => !RAUM || c.c === RAUM, DUE = () => C.filter(c => c.d <= 9), WEEK = () => C.filter(c => c.d > 9 && c.d <= 16), LATER = () => C.filter(c => c.d > 16);
const mine = c => !KID || c.who === ME;

/* ---------- Haus: Licht an = hier ist etwas dran ---------- */
const ART = {
  LAUNDRY: `<path d="M14 20q94 16 188 0" class="ln"/><path d="M40 24l-5 26h10l3-9 3 9h10l-5-26z" fill="#8fa6bf"/><path d="M86 28h26v26H86z" fill="#e6bfa8"/><path d="M134 27v18a7 7 0 0 0 7 7h9v-9h-6V27z" fill="#a98bb4"/>
    <rect x="112" y="62" width="64" height="66" rx="9" fill="#fbf9f4" class="ed"/><circle cx="144" cy="99" r="20" fill="#dfe7ee" class="ed"/><path d="M127 101q8-7 17 0t17 0a17 17 0 0 1-34 0z" fill="#7a93ad"/><circle cx="123" cy="71" r="2.500" fill="#c98b6b"/><path d="M134 71h30" class="ln"/>
    <path d="M38 98h52l-6 30H44z" fill="#d8b48a" class="ed"/><path d="M42 98q8-16 22-9 14-8 22 9z" fill="#f3e3d8" class="ed"/><path d="M42 108h44M43 118h41" class="ln"/>`,
  PETS: `<rect x="26" y="30" width="38" height="30" rx="4" fill="#fbf9f4" class="ed"/><path d="M32 54l9-12 7 8 5-5 6 9z" fill="#9fbfa9"/>
    <ellipse cx="128" cy="122" rx="58" ry="10" fill="#c9a27a"/><path d="M98 120c-4-34 10-48 28-48 22 0 34 20 30 48z" fill="#c98b6b"/><path d="M104 78l-5-24 15 9q10-4 20 0l15-9-4 24c4 22-41 22-41 0z" fill="#d79a7b"/><path d="M116 76v3M132 76v3" stroke="#4a342a" stroke-width="3" stroke-linecap="round"/><path d="M121 84q3 3 6 0" stroke="#4a342a" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M155 118c20 2 26-14 18-26" stroke="#c98b6b" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M70 119q0-8 4-8h108q4 0 4 8 0 9-12 9H82q-12 0-12-9z" fill="#e6cfae" class="ed"/>
    <path d="M22 116h36l-5 12H27z" fill="#7a93ad"/><path d="M27 116q13-9 26 0z" fill="#8a5a44"/>`,
  CLEANING: `<circle cx="150" cy="42" r="21" fill="#dfe7ee" class="ed"/><path d="M140 48l14-16M150 52l10-12" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
    <path d="M26 84h122q4 0 4 6c0 22-14 32-32 32H56c-18 0-32-10-32-32q0-6 2-6z" fill="#fbf9f4" class="ed"/><path d="M50 122l-5 6M126 122l5 6" class="ln"/><path d="M36 84V56q0-10 10-10t10 9" class="ln" stroke-width="3"/>
    <g fill="#fff" class="ed"><circle cx="76" cy="80" r="9"/><circle cx="92" cy="76" r="12"/><circle cx="110" cy="80" r="9"/><circle cx="98" cy="58" r="4"/><circle cx="120" cy="62" r="3"/></g>
    <path d="M168 98h30l-4 30h-22z" fill="#7a93ad"/><path d="M168 98q15-24 30 0" class="ln"/><path d="M170 106h26" stroke="#fff" stroke-opacity=".6" stroke-width="3"/>`,
  PLANTS: `<rect x="44" y="18" width="128" height="72" rx="6" fill="#dbe7ec" class="ed"/><path d="M108 18v72M44 54h128" class="ln"/><path d="M34 92h148v8H34z" fill="#d8b48a"/>
    <path d="M54 72h22l-3 20H57z" fill="#c98b6b"/><path d="M65 72c-16-4-18-20-16-28 12 4 18 14 16 28zM65 72c14-6 16-18 13-28-11 5-15 15-13 28z" fill="#6f9a7e"/>
    <path d="M98 76h20l-3 16h-14z" fill="#7a93ad"/><path d="M108 76V50M108 62c10 0 14-6 14-13-9 0-14 5-14 13zM108 68c-10 0-14-6-14-13 9 0 14 5 14 13z" fill="#8fb39b" stroke="#6f9a7e" stroke-width="2"/>
    <path d="M140 74h24l-4 18h-16z" fill="#d4ad55"/><g fill="#5f8a6f"><ellipse cx="152" cy="62" rx="7" ry="14"/><ellipse cx="142" cy="66" rx="5" ry="11" transform="rotate(-28 142 66)"/><ellipse cx="162" cy="66" rx="5" ry="11" transform="rotate(28 162 66)"/></g>
    <path d="M30 108h30v20H30z" fill="#9fbfa9" class="ed"/><path d="M60 116l18-10M30 112q-12 0-10 8t10 6" class="ln" stroke-width="3"/>`,
  TRASH: `<g class="ed"><path d="M22 72h46l-5 56H27z" fill="#8f9a92"/><path d="M84 72h46l-5 56H89z" fill="#b48563"/><path d="M146 72h46l-5 56h-36z" fill="#dfbd6b"/></g>
    <g class="ed"><rect x="17" y="62" width="56" height="11" rx="5" fill="#7d8980"/><rect x="79" y="62" width="56" height="11" rx="5" fill="#9f7152"/><rect x="141" y="62" width="56" height="11" rx="5" fill="#cda950"/></g>
    <path d="M45 88v24M37 94v18M53 94v18" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/><path d="M107 112c-12-3-12-16-8-22 10 3 14 12 8 22zM107 112c6-1 10-6 10-12-7 1-10 6-10 12z" fill="#dfe9d8"/><path d="M160 104l9-14 9 14z" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="3.500" stroke-linejoin="round"/>
    <path d="M96 62q2-16 12-14t10 14" fill="#9fbfa9"/>`,
  OTHER: `<rect x="24" y="22" width="106" height="56" rx="6" fill="#e6cfae" class="ed"/><g fill="#b4946a"><circle cx="36" cy="32" r="1.800"/><circle cx="76" cy="32" r="1.800"/><circle cx="118" cy="32" r="1.800"/><circle cx="36" cy="68" r="1.800"/><circle cx="118" cy="68" r="1.800"/></g>
    <path d="M52 40v30" stroke="#a9624a" stroke-width="5" stroke-linecap="round"/><path d="M40 34h22q4 0 4 5v3H40z" fill="#7d8980"/><path d="M94 70V48" stroke="#7a93ad" stroke-width="6" stroke-linecap="round"/><path d="M85 34a10 10 0 1 0 18 0v8l-9 4-9-4z" fill="#7a93ad"/>
    <path d="M168 0v30" class="ln"/><path d="M150 48q0-18 18-18t18 18z" fill="#6f9a7e" class="ed"/><circle cx="168" cy="50" r="6" fill="#f5dfa0"/>
    <rect x="98" y="92" width="88" height="36" rx="6" fill="#c98b6b" class="ed"/><path d="M98 106h88" stroke="#fff" stroke-opacity=".5" stroke-width="2"/><rect x="135" y="101" width="14" height="10" rx="2.500" fill="#fbf9f4"/><path d="M126 92v-6q0-5 5-5h22q5 0 5 5v6" class="ln" stroke-width="3.500"/>`,
};
const roomState = k => { const a = C.filter(c => c.c === k), due = a.filter(c => c.d <= 9), over = due.filter(c => c.d < 9), nx = a.filter(c => c.d > 9).sort((x, y) => x.d - y.d)[0];
  if (over.length) return ['over', `${due.length === 1 ? 'Seit gestern' : due.length + ' dran'}`]; if (due.length) return ['due', due.length === 1 ? 'Heute dran' : `${due.length} heute`];
  return nx ? ['ok', nx.d <= 16 ? `${wd(nx.d)} wieder` : nx.d > 31 ? `${nx.d - 31}. Jan` : `${nx.d}. Dez`] : ['nil', 'Nichts geplant']; };
const houseHTML = () => { const K = Object.keys(CAT), ok = K.filter(k => ['ok', 'nil'].includes(roomState(k)[0])).length, n = ST === 'empty' ? 0 : ok;
  return `<div class="house" role="group" aria-label="Bereiche im Haus">
  <div class="roof"><svg viewBox="0 0 480 150" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="rf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="r1"/><stop offset="1" class="r2"/></linearGradient><pattern id="tl" width="26" height="18" patternUnits="userSpaceOnUse"><path d="M0 0q0 13 13 13T26 0" fill="none" stroke="#fff" stroke-opacity=".17" stroke-width="1.600"/></pattern></defs>
    <path d="M356 18h40v78h-40z" class="chim"/><path d="M350 12h52v12h-52z" class="chim2"/><path d="M14 150Q0 150 8 139L218 14q22-13 44 0L472 139q8 11-6 11z" fill="url(#rf)"/><path d="M14 150Q0 150 8 139L218 14q22-13 44 0L472 139q8 11-6 11z" fill="url(#tl)"/></svg>
    <div class="attic"><span class="rg" style="--p:${n / 6 * 100}"><b>${n}<small>/6</small></b></span><span class="at-t">${ST === 'empty' ? 'Noch nichts geplant' : n === 6 ? 'Alles frisch!' : 'Bereiche fertig'}</span></div></div>
  <div class="rooms">${K.map(k => { const [s, l] = roomState(k); return `<button class="room ${s} ${RAUM === k ? 'on' : ''}" aria-pressed="${RAUM === k}" aria-label="${CAT[k]}: ${l}"><span class="rt-l"><b>${CAT[k]}</b><span class="rs">${s === 'ok' ? ei('ok') : s === 'nil' ? '' : '<i></i>'}${l}</span></span><svg class="art" viewBox="0 0 216 132" aria-hidden="true">${ART[k]}</svg></button>`; }).join('')}</div><div class="ground"></div></div>`; };

/* ---------- Listen ---------- */
const chips = n => `<div class="whos" role="radiogroup" aria-label="Person wählen"><span class="wf on" role="radio" aria-checked="true"><span class="avatar all" style="--c:#8f9a92">${ic('users')}</span>Alle<em>${DUE().length}</em></span>${Object.keys(M).slice(0, n).map(p => `<span class="wf" role="radio" aria-checked="false">${av(p)}${p}${p === ME ? '<i>(ich)</i>' : ''}<em>${DUE().filter(c => c.who === p).length}</em></span>`).join('')}</div>`;
const noNum = h => ['load', 'error', 'empty'].includes(ST) ? h.replace(/<em>\d+<\/em>/g, '').replace(/ · \d+ (heute )?dran/, '') : h;
const row = (c, o = {}) => `<div class="ta ch ${c.d < 9 ? 'over' : ''} ${o.hover === c.id ? 'hover' : ''} ${o.pend === c.id ? 'pend' : ''}" role="listitem">${mine(c) ? `<span class="ck ${o.pend === c.id ? 'on' : ''}" data-acc="${M[c.who].acc}" role="checkbox" aria-checked="${o.pend === c.id}" aria-label="${c.t} erledigt"></span>` : `<span class="lk" title="Nur ${c.who} hakt das ab">${ei('lock')}</span>`}
  <div class="ta-tx"><b>${c.t}</b>${c.x ? `<p>${c.x}</p>` : ''}<div class="ta-m">${c.d < 9 ? `<span class="tc warn">${ic('clock')}Seit gestern</span>` : ''}<span class="tc">${ei(c.c)}${CAT[c.c]}</span><span class="tc">${ei('repeat')}${c.r}</span></div></div>
  ${KID ? '' : `<div class="ta-acts"><span class="si-b" aria-label="Bearbeiten">${ei('edit')}</span><span class="si-b dz" aria-label="Löschen">${ei('trash')}</span></div>`}<div class="ta-who">${av(c.who)}<small>${c.who}</small></div></div>`;
const soon = c => `<div class="sn" role="listitem"><span class="dt"><small>${c.d > 31 ? 'Jan' : wd(c.d)}</small><b>${c.d > 31 ? c.d - 31 : c.d}</b></span><span class="sx"><b>${c.t}</b><small>${CAT[c.c]} · ${c.r}</small></span>${av(c.who)}</div>`;
const dueHTML = (o = {}) => { const a = DUE().filter(inR); return `<div class="sec-h">Heute dran<em>${a.length}</em>${RAUM ? `<span class="fx">${ei(RAUM)}Nur ${CAT[RAUM]}${ei('x')}</span>` : `<span class="r">${a.length ? o.hint ?? 'Überfälliges zuerst' : ''}</span>`}</div>${a.length ? `<div class="tas" role="list">${a.map(c => row(c, o)).join('')}</div>` : `<div class="fin"><span>✨</span><div><b>Für heute ist alles geschafft.</b><small>Als Nächstes: ${WEEK()[0]?.t ?? '–'} (${wd(WEEK()[0]?.d ?? 10)})</small></div></div>`}`; };
const weekHTML = n => { const a = WEEK().filter(inR); return a.length ? `<div class="sec-h">Nächste 7 Tage<em>${a.length}</em></div><div class="soon" role="list">${a.slice(0, n).map(soon).join('')}</div>` : ''; };
const laterHTML = () => { const a = LATER().filter(inR); return a.length ? `<div class="dn">${ic('cal')}Später geplant <em>${a.length}</em>${ei('down')}</div>` : ''; };
const shareHTML = () => `<div class="glass card"><div class="card-h"><span class="ic">${ic('users')}</span><h3>Wer macht wie viel?</h3></div><div class="shr">${Object.keys(M).map(p => { const n = C.filter(c => c.who === p).length; return `<div class="sh ${KID && p === ME ? 'ich' : ''}" data-acc="${M[p].acc}">${av(p)}<div><span><b>${p}</b><small>${n} ${n === 1 ? 'Aufgabe' : 'Aufgaben'}</small></span><div class="bar"><i style="width:${n / 4 * 100}%"></i></div></div></div>`; }).join('')}</div></div>`;
const recentHTML = n => `<div class="glass card"><div class="card-h"><span class="ic">${ei('ok')}</span><h3>Gerade geschafft</h3></div><div class="rec">${DONE.slice(0, n).map(([t, p, w]) => `<div class="rc">${av(p)}<div><b>${t}</b><small>${p} · ${w}</small></div></div>`).join('')}</div></div>`;
const emptyHTML = () => `<div class="mt"><div class="emj">🏡</div><h2>Der Haushaltsplan ist noch leer.</h2><p>${KID ? 'Aufgaben im Haushalt legen die Eltern an.' : 'Plant wiederkehrende Handgriffe einmal und verteilt sie fair auf die Familie.'}</p>${KID ? '' : `<span class="btn primary">${ic('plus')}Erste Aufgabe anlegen</span>`}</div>`;
const toastHTML = `<div class="toast" role="status"><span class="t" style="--s:'4'"></span><span class="tx"><b>Biomüll rausbringen</b> erledigt<small>Wieder dran: Mi 16. Dezember</small></span><span class="undo">${ei('undo')}Rückgängig</span></div>`;

/* ---------- Formular ---------- */
const formHTML = (edit, sheet) => { const c = edit ? C[0] : { t: 'Kühlschrank auswischen', c: 'CLEANING', who: 'Jonas', r: 'Monatlich' };
  return `<div class="ed-hd"><div><div class="eyebrow">${edit ? 'Zuletzt erledigt am 1. Dezember' : 'Sehen alle in der Familie'}</div><h3>${edit ? 'Aufgabe bearbeiten' : 'Neue Haushaltsaufgabe'}</h3></div><span class="cp-x" aria-label="Schließen">${ei('x')}</span></div>
  <label class="fl"><span>Was ist zu tun?</span><span class="in focus">${c.t}<i class="caret"></i><small>${c.t.length}/120</small></span></label>
  <div class="cp-l">Bereich</div><div class="catp">${Object.keys(CAT).map(k => `<span class="cp ${k === c.c ? 'on' : ''}" role="radio" aria-checked="${k === c.c}">${ei(k)}${CAT[k]}</span>`).join('')}</div>
  <div class="cp-l">Wer ist dran?</div><div class="pk">${Object.keys(M).map(p => `<span class="pc ${p === c.who ? 'on' : ''}">${av(p)}${p}</span>`).join('')}</div>
  <div class="cp-l">Wie oft?</div><div class="pk">${['Einmalig', 'Täglich', 'Wöchentlich', 'Alle zwei Wochen', 'Monatlich'].map(r => `<span class="pc t ${r === c.r ? 'on' : ''}">${r}</span>`).join('')}</div>
  <div class="cp-l">Das nächste Mal</div><div class="pk">${edit ? '<span class="pc t on">Di 8. Dez</span>' : ''}<span class="pc t">Heute</span><span class="pc t">Morgen</span>${edit ? '' : '<span class="pc t on">Sa 12. Dez</span>'}<span class="pc t">${ic('cal')}Datum …</span></div>
  ${edit ? '' : `<div class="hint">${ei('repeat')}Danach wieder am 12. Januar, 12. Februar …</div>`}
  ${sheet && !edit ? '' : `<label class="fl"><span>Hinweis <em>optional</em></span><span class="in ta2">${c.x ?? '<span class="ph">Was sollte man dabei beachten?</span>'}</span></label>`}
  <div class="cp-ft">${edit ? `<span class="btn danger-t">${ei('trash')}Löschen</span>` : ''}<span style="flex:1" class="spacer"></span><span class="btn">Abbrechen</span><span class="btn primary">${edit ? 'Speichern' : 'Hinzufügen'}</span></div>`; };
