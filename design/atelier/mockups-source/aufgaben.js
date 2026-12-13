// Aufgaben & Routinen – gemeinsame Bausteine für aufgaben*.html (nur Referenz, nicht 1:1 Code)
// URL-Parameter: ?theme=dark → Abendmodus · ?as=paul → Kind-Sicht · ?as=miriam → Elternteil
(function () {
  const q = new URLSearchParams(location.search);
  window.Q = q;
  if (q.get('theme') === 'dark') {
    document.documentElement.classList.add('dark');
    document.write('<link rel="stylesheet" href="dark.css">');
  }
  // Zusätzliche Linien-Icons (24er Raster, 1.8 Strich) – gleiche Sprache wie icons.js
  const s = {
    edit: '<path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12.5c.1.8.7 1.5 1.6 1.5h6.8c.9 0 1.5-.7 1.6-1.5L18 7M9 7V4.5c0-.3.2-.5.5-.5h5c.3 0 .5.2.5.5V7"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
    ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    down: '<path d="M6 9l6 6 6-6"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',
    dusk: '<path d="M3 17h18M6 21h12"/><path d="M7 17a5 5 0 0 1 10 0"/><path d="M12 4v3M4.9 8.9l1.6 1.6M19.1 8.9l-1.6 1.6"/>',
    repeat: '<path d="M17 3l3 3-3 3"/><path d="M4 11V9.5A3.5 3.5 0 0 1 7.5 6H20"/><path d="M7 21l-3-3 3-3"/><path d="M20 13v1.5a3.5 3.5 0 0 1-3.5 3.5H4"/>',
    shield: '<path d="M12 3l7 3v5.5c0 4.4-3 7.9-7 9.5-4-1.6-7-5.1-7-9.5V6z"/><path d="M9 12l2 2 4-4"/>',
    hour: '<path d="M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9"/>',
    grip: '<circle cx="9" cy="7" r=".9" fill="currentColor"/><circle cx="15" cy="7" r=".9" fill="currentColor"/><circle cx="9" cy="12" r=".9" fill="currentColor"/><circle cx="15" cy="12" r=".9" fill="currentColor"/><circle cx="9" cy="17" r=".9" fill="currentColor"/><circle cx="15" cy="17" r=".9" fill="currentColor"/>',
    bang: '<path d="M12 5v9"/><circle cx="12" cy="19" r=".6" fill="currentColor"/>',
  };
  document.write(`<svg width="0" height="0" style="position:absolute">${Object.entries(s).map(([k, d]) =>
    `<symbol id="e-${k}" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</g></symbol>`).join('')}</svg>`);
  window.ei = (n, cls = '') => `<svg class="icon ${cls}"><use href="#e-${n}"/></svg>`;
})();

// Demo-Familie · „heute“ = Mi 9. Dezember, 15:42 · Farbe = member.palette über resolveMemberColor()
const M = {
  Jonas: { acc: 'clay', role: 'Elternteil · Admin' }, Miriam: { acc: 'plum', role: 'Elternteil' },
  Paul: { acc: 'sage', role: 'Kind' }, Lina: { acc: 'dove', role: 'Kind' }, Ida: { acc: 'butter', role: 'Kind' },
};
const av = (n, size = '') => n ? `<span class="avatar ${size}" data-acc="${M[n].acc}" style="--c:var(--av)" aria-hidden="true">${n[0]}</span>` : `<span class="avatar ${size} all" aria-hidden="true">${ic('users')}</span>`;
const PERIODS = {
  MORNING: { t: 'Morgen', i: 'sun', when: 'bis 9 Uhr' }, AFTERNOON: { t: 'Nachmittag', i: 'dusk', when: 'jetzt' }, EVENING: { t: 'Abend', i: 'moon', when: 'ab 18 Uhr' },
};
// Routinen-Läufe von heute (RoutineRun) · s: [Titel, erledigt]
const RUNS = [
  { id: 'pm', p: 'MORNING', t: 'Morgenroutine', who: 'Paul', s: [['Anziehen', 1], ['Frühstücken', 1], ['Zähne putzen', 1], ['Ranzen packen', 1]] },
  { id: 'lm', p: 'MORNING', t: 'Morgenroutine', who: 'Lina', s: [['Anziehen', 1], ['Frühstücken', 1], ['Zähne putzen', 1], ['Haare kämmen', 1]] },
  { id: 'im', p: 'MORNING', t: 'Fertig machen', who: 'Ida', s: [['Anziehen', 1], ['Zähne putzen', 1], ['Kita-Tasche', 1]] },
  { id: 'pa', p: 'AFTERNOON', t: 'Nach der Schule', who: 'Paul', s: [['Ranzen ausräumen', 1], ['Brotdose in die Spüle', 1], ['Hausaufgaben', 0], ['20 Minuten lesen', 0]] },
  { id: 'la', p: 'AFTERNOON', t: 'Nach der Schule', who: 'Lina', s: [['Jacke aufhängen', 1], ['Hausaufgaben', 0], ['Geige üben', 0]] },
  { id: 'pe', p: 'EVENING', t: 'Abendroutine', who: 'Paul', s: [['Ranzen für morgen', 0], ['Duschen', 0], ['Zähne putzen', 0], ['Lesen', 0]] },
  { id: 'le', p: 'EVENING', t: 'Abendroutine', who: 'Lina', s: [['Kleidung rauslegen', 0], ['Zähne putzen', 0], ['Lesen', 0]] },
  { id: 'ie', p: 'EVENING', t: 'Ins Bett', who: 'Ida', s: [['Schlafanzug', 0], ['Zähne putzen', 0], ['Vorlesen', 0]] },
];
// Aufgaben (Task) · Reihenfolge wie API: offen → wartet → erledigt, dann Fälligkeit
const TASKS = [
  { id: 1, t: 'Pfandflaschen wegbringen', who: 'Paul', due: 'over', st: 2 },
  { id: 2, t: 'Geschenk für Omas Geburtstag besorgen', d: 'Sie wünscht sich ein Hörbuch – Liste hängt an der Pinnwand.', who: 'Miriam', due: 'today', prio: 'HIGH' },
  { id: 3, t: 'Altpapier rausbringen', who: 'Paul', due: 'today', st: 2, rep: 'Mi' },
  { id: 4, t: 'Geschirrspüler ausräumen', who: 'Lina', due: 'today', st: 1, rep: 'Täglich' },
  { id: 5, t: 'Winterreifen-Termin vereinbaren', d: 'Werkstatt hat bis 18 Uhr offen', who: 'Jonas', due: 'today' },
  { id: 6, t: 'Blumen gießen', due: 'today', rep: 'Mo · Mi · Fr' },
  { id: 7, t: 'Zimmer aufräumen', who: 'Ida', due: 'today', st: 3, chk: true, wait: true },
  { id: 8, t: 'Hamsterkäfig sauber machen', who: 'Lina', due: 'today', st: 5, chk: true, wait: true },
];
const SOON = [
  { d: 'Fr', n: '11', t: 'Adventskalender befüllen', who: 'Miriam' },
  { d: 'Sa', n: '12', t: 'Weihnachtskarten schreiben', who: null },
  { d: 'Mo', n: '14', t: 'Fahrradlicht reparieren', who: 'Jonas', st: 0 },
];
const DONE = [
  { t: 'Tisch decken', who: 'Ida', at: '12:20', st: 1 }, { t: 'Wäsche aufhängen', who: 'Miriam', at: '11:05' },
  { t: 'Müll trennen', who: 'Paul', at: '07:40', st: 1 }, { t: 'Brotdosen packen', who: 'Jonas', at: '07:10' },
];
// RewardBalance + nächstes Ziel aus Reward[] (kleinste costPoints > Stand)
const STARS = [
  { who: 'Paul', pts: 42, goal: ['🎬', 'Kinoabend', 50] },
  { who: 'Lina', pts: 28, goal: ['🍦', 'Eis essen gehen', 30] },
  { who: 'Ida', pts: 13, goal: ['📚', 'Extra Vorlesezeit', 15] },
];

const done = r => r.s.filter(x => x[1]).length;
// Fortschrittsring einer Routine
function ringHTML(r, size = 44) {
  const d = done(r), n = r.s.length, p = Math.round(d / n * 100);
  return `<span class="rg" data-acc="${M[r.who].acc}" style="--p:${p};--s:${size}px" role="img" aria-label="${d} von ${n} Schritten">${d === n ? ei('ok') : `<b>${d}<small>/${n}</small></b>`}</span>`;
}
// Routinen-Karte. o: { kid, me, focus, compact }
function runHTML(r, o = {}) {
  const mine = !o.kid || r.who === o.me, d = done(r);
  const steps = r.s.map(([t, ok], i) => `<div class="st ${ok ? 'ok' : ''} ${o.focus === i ? 'focus' : ''}" role="listitem">
      ${mine ? `<span class="ck" role="checkbox" aria-checked="${!!ok}" aria-label="${t} ${ok ? 'erledigt' : 'abhaken'}"></span>` : `<span class="ck ro" aria-hidden="true"></span>`}<span>${t}</span></div>`).join('');
  return `<article class="rt ${d === r.s.length ? 'fin' : ''}" data-acc="${M[r.who].acc}">
    <header>${av(r.who)}<div><h4>${r.t}</h4><small>${r.who} · ${d} von ${r.s.length}</small></div>${ringHTML(r, 44)}</header>
    ${o.compact ? '' : `<div class="sts" role="list">${steps}</div>`}
    ${!mine && !o.compact ? `<div class="lockh">${ei('lock')}Nur ${r.who} hakt diese Schritte ab.</div>` : ''}</article>`;
}
// Tageszeit-Kachel. o: { sel, mini }
function perHTML(p, o = {}) {
  const rs = RUNS.filter(r => r.p === p), fin = rs.filter(r => done(r) === r.s.length).length;
  const st = o.mini ? (fin === rs.length ? `${ei('ok')}geschafft` : p === 'EVENING' ? PERIODS[p].when : `${fin} von ${rs.length}`)
    : fin === rs.length ? `${ei('ok')}Alle ${rs.length} geschafft` : p === 'EVENING' ? `${rs.length} Routinen · ${PERIODS[p].when}` : `${fin} von ${rs.length} geschafft`;
  return `<span class="per ${o.sel ? 'on' : ''} ${fin === rs.length ? 'fin' : ''} ${o.focus ? 'focus' : ''}" role="tab" aria-selected="${!!o.sel}">
    <span class="pi">${PERIODS[p].i === 'moon' ? ic('moon') : ei(PERIODS[p].i)}</span><span class="pt"><b>${PERIODS[p].t}${p === 'AFTERNOON' ? '<em>jetzt</em>' : ''}</b><small>${st}</small></span></span>`;
}
const dueLabel = { over: ['warn', 'Seit gestern'], today: ['', 'Heute'] };
// Aufgabenzeile. o: { kid, me, hover, focus, compact, canManage, pend }
function taskHTML(t, o = {}) {
  const mine = !o.kid || t.who === o.me, hi = t.prio === 'HIGH';
  const chips = [
    t.due === 'over' ? `<span class="tc warn">${ic('clock')}${dueLabel.over[1]}</span>` : '',
    hi ? `<span class="tc hi">${ei('bang')}Wichtig</span>` : '',
    t.rep ? `<span class="tc">${ei('repeat')}${t.rep}</span>` : '',
    t.st ? `<span class="tc star">${ic('star')}${t.st}</span>` : '',
    t.chk && !t.wait ? `<span class="tc">${ei('shield')}Eltern-Check</span>` : '',
  ].join('');
  const box = t.wait ? `<span class="ck wait" role="img" aria-label="Wartet auf Bestätigung">${ei('hour')}</span>`
    : mine ? `<span class="ck ${o.pend ? 'on' : ''}" role="checkbox" aria-checked="${!!o.pend}" aria-label="${t.t} erledigen"></span>` : av(t.who, 'slot');
  const acts = o.canManage && !t.wait ? `<div class="ta-acts"><span class="si-b" aria-label="${t.t} bearbeiten">${ei('edit')}</span><span class="si-b dz" aria-label="${t.t} löschen">${ei('trash')}</span></div>` : '';
  const verify = t.wait ? (o.canManage ? `<span class="btn ok">${ei('ok')}Bestätigen</span>` : `<span class="tc wait">${ei('hour')}Wartet auf Eltern</span>`) : '';
  return `<div class="ta ${hi ? 'hi' : ''} ${t.wait ? 'waiting' : ''} ${o.pend ? 'pend' : ''} ${o.hover ? 'hover' : ''} ${o.focus ? 'focus' : ''} ${o.compact ? 'cpt' : ''}" role="listitem">
    ${box}<div class="ta-tx"><b>${t.t}</b>${t.d && !o.compact ? `<p>${t.d}</p>` : ''}${chips ? `<div class="ta-m">${chips}</div>` : ''}</div>
    ${verify}${o.compact ? '' : acts}<span class="ta-who">${av(t.who)}${o.compact ? '' : `<small>${t.who || 'Alle'}</small>`}</span></div>`;
}
// Personen-Filter (Zuständigkeit). sel: 'all' | Name
function whoHTML(sel = 'all', o = {}) {
  const cnt = n => TASKS.filter(t => !t.wait && (n === 'all' || t.who === n)).length - (o.pend && (n === 'all' || n === o.me) ? 1 : 0);
  const chip = (n, lab) => `<span class="wf ${sel === n ? 'on' : ''}" role="radio" aria-checked="${sel === n}">${n === 'all' ? `<span class="avatar all" aria-hidden="true">${ic('users')}</span>` : av(n)}${lab}<em>${cnt(n)}</em></span>`;
  return chip('all', 'Alle') + Object.keys(M).filter(n => !o.kidsOnly || M[n].role === 'Kind').map(n => chip(n, o.me === n ? `${n} <i>(ich)</i>` : n)).join('');
}
// Sterne-Karte (RewardBalance) · o: { me, mini }
function starsHTML(o = {}) {
  const rows = STARS.filter(s => !o.only || s.who === o.only).map(s => `<div class="sr ${o.me === s.who ? 'me' : ''}" data-acc="${M[s.who].acc}">${av(s.who, 'lg')}
    <div class="sr-t"><div class="sr-h"><b>${s.who}</b><span class="sr-n num">${s.pts}${ic('star')}</span></div>
    <div class="bar"><i style="width:${s.pts / s.goal[2] * 100}%"></i></div><small>noch ${s.goal[2] - s.pts} bis ${s.goal[0]} ${s.goal[1]}</small></div></div>`).join('');
  return `<div class="card-h"><span class="ic star">${ic('star')}</span><h3>Sterne</h3><span class="spacer"></span><span class="link">Schätze${ic('right')}</span></div><div class="srs">${rows}</div>`;
}
// Zeile „Bitte bestätigen“ (nur Eltern)
function verHTML(t) {
  return `<div class="vr" role="listitem">${av(t.who)}<div class="vr-t"><b>${t.t}</b><small>${t.who} · seit 15:10${t.st ? ` · <span class="tc star">${ic('star')}${t.st}</span>` : ''}</small></div>
    <span class="btn ok" aria-label="${t.t} bestätigen">${ei('ok')}Bestätigen</span></div>`;
}
// Aufklappbare Zeile „Heute erledigt“
const doneRowHTML = (n, open) => `<div class="dn" role="button" aria-expanded="${!!open}">${ei('ok')}Heute erledigt <em>${n}</em>${ei('down')}</div>`;
function toastHTML(text, sec = 5, err) {
  return `<div class="toast ${err ? 'err' : ''}" role="${err ? 'alert' : 'status'}">${err ? '' : `<span class="t" style="--s:'${sec}'"></span>`}<span class="tx">${text}</span><span class="undo">${ei('undo')}Rückgängig</span></div>`;
}

// Aufgaben-Formular (Dialog Desktop/Tablet, Sheet Mobile). m: { mode, t, d, who, due, prio, st, chk, focus }
function taskFormHTML(m = {}) {
  const edit = m.mode === 'edit', who = m.who || '', st = m.st ?? 0, prio = m.prio || 'MEDIUM';
  const fld = (lab, val, ph, max, f, area) => `<label class="fl"><span>${lab}</span><span class="in ${area ? 'ta2' : ''} ${f ? 'focus' : ''}">${val ? `<span>${val}</span>` : `<span class="ph">${ph}</span>`}${f ? '<i class="caret"></i>' : ''}<small>${(val || '').length}/${max}</small></span></label>`;
  const people = `<span class="pc t ${!who ? 'on' : ''}" role="radio" aria-checked="${!who}">Niemand</span>` + Object.keys(M).map(n => `<span class="pc ${n === who ? 'on' : ''}" role="radio" aria-checked="${n === who}">${av(n)}${n}</span>`).join('');
  const dues = ['Ohne', 'Heute', 'Morgen'].map(d => `<span class="pc t ${d === (m.due || 'Ohne') ? 'on' : ''}" role="radio">${d}</span>`).join('') + `<span class="pc t" role="radio">${ic('cal')}Datum …</span>`;
  const prios = [['LOW', 'Niedrig'], ['MEDIUM', 'Normal'], ['HIGH', 'Wichtig']].map(([k, l]) => `<span class="pc t ${k === prio ? 'on' : ''}" role="radio">${l}</span>`).join('');
  const stars = [0, 1, 2, 3, 5, 10, 15, 20].map(n => `<span class="pc t s ${n === st ? 'on' : ''}" role="radio" aria-label="${n} Sterne">${n ? `${ic('star')}${n}` : 'Keine'}</span>`).join('');
  return `<div class="ed-hd"><div><div class="eyebrow">${edit ? 'Angelegt von Jonas · Mo 7. Dez' : 'Sehen alle in der Familie'}</div><h3>${edit ? 'Aufgabe bearbeiten' : 'Neue Aufgabe'}</h3></div><span class="cp-x" aria-label="Schließen">${ei('x')}</span></div>
    ${fld('Was ist zu tun?', m.t, 'z. B. Altpapier rausbringen', 140, m.focus === 't')}
    ${m.compact ? '' : fld('Beschreibung <em>optional</em>', m.d, 'Was hilft beim Erledigen?', 2000, m.focus === 'd', true)}
    <div class="cp-l">Für wen?</div><div class="pk" role="radiogroup" aria-label="Für wen">${people}</div>
    <div class="g2"><div><div class="cp-l">Fällig</div><div class="pk" role="radiogroup" aria-label="Fällig">${dues}</div></div>
      <div><div class="cp-l">Wichtigkeit</div><div class="pk" role="radiogroup" aria-label="Wichtigkeit">${prios}</div></div></div>
    <div class="cp-l">Sterne als Belohnung</div><div class="pk" role="radiogroup" aria-label="Sterne">${stars}</div>
    ${st > 0 && !who ? `<div class="hint">${ic('help')}Wähle eine Person aus, damit die Sterne gutgeschrieben werden.</div>` : ''}
    <div class="cp-row"><span class="ri">${ei('shield')}</span><div><b>Eltern-Check</b><small>Erst nach Bestätigung erledigt und gutgeschrieben</small></div><span class="switch ${m.chk ? 'on' : ''}" role="switch" aria-checked="${!!m.chk}"><i></i></span></div>
    <div class="cp-ft">${edit ? `<span class="btn danger-t">${ei('trash')}Löschen</span>` : ''}<span class="spacer"></span><span class="btn">Abbrechen</span><span class="btn primary">${edit ? 'Speichern' : '<svg class="icon"><use href="#i-plus"/></svg>Hinzufügen'}</span></div>`;
}
// Routinen-Formular (nur Eltern). m: { mode }
function routineFormHTML(m = {}) {
  const edit = m.mode === 'edit';
  const days = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((d, i) => `<span class="pc t ${i < 5 ? 'on' : ''}" role="checkbox" aria-checked="${i < 5}">${d}</span>`).join('');
  const steps = ['Ranzen ausräumen', 'Brotdose in die Spüle', 'Hausaufgaben', '20 Minuten lesen'].map((s, i) => `<div class="stp">${ei('grip')}<span class="n">${i + 1}</span><span>${s}</span><span class="si-b" aria-label="Schritt ${i + 1} entfernen">${ei('x')}</span></div>`).join('');
  const people = Object.keys(M).map(n => `<span class="pc ${n === 'Paul' ? 'on' : ''}" role="radio" aria-checked="${n === 'Paul'}">${av(n)}${n}</span>`).join('');
  const pers = Object.entries(PERIODS).map(([k, p]) => `<span class="pc t ${k === 'AFTERNOON' ? 'on' : ''}" role="radio">${p.i === 'moon' ? ic('moon') : ei(p.i)}${p.t}</span>`).join('');
  return `<div class="ed-hd"><div><div class="eyebrow">${edit ? 'Routine · läuft seit 2. Nov' : 'Wiederkehrende Schritte'}</div><h3>${edit ? 'Routine bearbeiten' : 'Neue Routine'}</h3></div><span class="cp-x" aria-label="Schließen">${ei('x')}</span></div>
    <label class="fl"><span>Name der Routine</span><span class="in focus"><span>Nach der Schule</span><i class="caret"></i><small>15/100</small></span></label>
    <div class="cp-l">Für wen?</div><div class="pk" role="radiogroup">${people}</div>
    <div class="cp-l">Tageszeit</div><div class="pk" role="radiogroup">${pers}</div>
    <div class="cp-l">An diesen Tagen <span>· Werktags</span></div><div class="pk">${days}</div>
    <div class="cp-l">Schritte <span>· 2 bis 12</span></div>${steps}<div class="stp add">${ic('plus')}Schritt hinzufügen</div>
    ${edit ? `<div class="cp-row"><span class="ri">${ei('repeat')}</span><div><b>Aktiv</b><small>Pausierte Routinen erscheinen nicht im Tag</small></div><span class="switch on"><i></i></span></div>` : ''}
    <div class="cp-ft">${edit ? `<span class="btn danger-t">${ei('trash')}Löschen</span>` : ''}<span class="spacer"></span><span class="btn">Abbrechen</span><span class="btn primary">${edit ? 'Speichern' : 'Routine anlegen'}</span></div>`;
}
