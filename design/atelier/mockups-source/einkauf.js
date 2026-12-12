// Einkauf – gemeinsame Bausteine für einkauf*.html (nur Referenz, nicht 1:1 Code)
// URL-Parameter: ?theme=dark → Abendmodus (lädt dark.css + html.dark) · ?as=paul → Kind-Sicht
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
    bang: '<path d="M12 5v9"/><circle cx="12" cy="19" r=".6" fill="currentColor"/>',
    down: '<path d="M6 9l6 6 6-6"/>',
    note: '<path d="M5 5h14v10l-4 4H5z"/><path d="M15 19v-4h4"/>',
    broom: '<path d="M14 4l-4 8"/><path d="M6.5 12h7l2 8h-11z"/><path d="M9 16v4M12 16v4"/>',
    bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
  };
  document.write(`<svg width="0" height="0" style="position:absolute">${Object.entries(s).map(([k, d]) =>
    `<symbol id="e-${k}" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</g></symbol>`).join('')}</svg>`);
  window.ei = (n, cls = '') => `<svg class="icon ${cls}"><use href="#e-${n}"/></svg>`;
})();

// Gespeicherte Listenfarbe (DB bleibt) → Atelier-Akzent aus member.palette
const ACC = { '#345B48': 'sage', '#D6855F': 'clay', '#5B7DB1': 'dove', '#9B6BB1': 'plum', '#CB8B33': 'butter', '#C85C5C': 'rose' };
const ACC_LABEL = { sage: 'Salbei', clay: 'Ton', dove: 'Taube', plum: 'Pflaume', butter: 'Butter', rose: 'Rose' };
const LIST_ICONS = ['🛒', '🛍️', '🥕', '🏠', '🎉', '🧺'];
// categoryMeta (bestehend, unverändert)
const CAT = {
  PRODUCE: ['🥕', 'Obst & Gemüse'], BAKERY: ['🥖', 'Bäckerei'], DAIRY: ['🥛', 'Kühlregal'], MEAT: ['🥩', 'Fleisch & Fisch'],
  PANTRY: ['🥫', 'Vorrat'], FROZEN: ['❄️', 'Tiefkühl'], DRINKS: ['🧃', 'Getränke'], HOUSEHOLD: ['🧽', 'Haushalt'],
  HYGIENE: ['🧴', 'Pflege'], OTHER: ['🛒', 'Sonstiges'],
};
const M = {
  Jonas: { c: 'var(--m-jonas)', role: 'Elternteil · Admin' }, Miriam: { c: 'var(--m-miriam)', role: 'Elternteil' },
  Paul: { c: 'var(--m-paul)', role: 'Kind' }, Lina: { c: 'var(--m-lina)', role: 'Kind' }, Ida: { c: 'var(--m-ida)', role: 'Kind' },
};
// Demo-Familie · „heute“ = Mi 9. Dezember, 15:42
const LISTS = [
  { id: 'w', name: 'Wocheneinkauf', icon: '🛒', col: '#345B48', open: 9 },
  { id: 'd', name: 'Drogerie', icon: '🧺', col: '#5B7DB1', open: 3 },
  { id: 'f', name: 'Adventsfeier', icon: '🎉', col: '#D6855F', open: 5 },
];
// Reihenfolge wie API: offen vor erledigt, dringend zuerst, dann Bereich, dann neueste
const ITEMS = [
  { id: 1, n: 'Hafermilch', q: '2 Packungen', c: 'DAIRY', by: 'Paul', urg: true },
  { id: 2, n: 'Backpapier', c: 'HOUSEHOLD', by: 'Jonas', urg: true },
  { id: 3, n: 'Äpfel', q: '1 kg', c: 'PRODUCE', by: 'Miriam' },
  { id: 4, n: 'Zitronen', q: '3 Stück', c: 'PRODUCE', by: 'Lina' },
  { id: 5, n: 'Vollkornbrot', c: 'BAKERY', by: 'Miriam' },
  { id: 6, n: 'Joghurt natur', q: '500 g', c: 'DAIRY', by: 'Jonas', note: 'Den ohne Zucker, bitte' },
  { id: 7, n: 'Butter', c: 'DAIRY', by: 'Miriam' },
  { id: 8, n: 'Mehl', q: 'Type 405', c: 'PANTRY', by: 'Miriam' },
  { id: 9, n: 'Zimt', c: 'PANTRY', by: 'Lina' },
  { id: 10, n: 'Kürbis', c: 'PRODUCE', by: 'Miriam', ck: 'Paul', at: '14:10' },
  { id: 11, n: 'Eier', q: '10 Stück', c: 'DAIRY', by: 'Jonas', ck: 'Miriam', at: '14:06' },
  { id: 12, n: 'Nudeln', q: '2 Packungen', c: 'PANTRY', by: 'Miriam', ck: 'Miriam', at: '14:02' },
  { id: 13, n: 'Spülmittel', c: 'HOUSEHOLD', by: 'Lina', ck: 'Lina', at: '13:58' },
];

// Eine Artikelzeile. o: { hover, compact, focus }
function rowHTML(it, o = {}) {
  const done = !!it.ck, urg = it.urg && !done;
  const meta = done ? `${it.ck} · ${it.at}` : `von ${it.by}`;
  const acts = done
    ? `<span class="si-b" aria-label="${it.n} löschen">${ei('trash')}</span>`
    : `<span class="si-b" aria-label="${it.n} bearbeiten">${ei('edit')}</span><span class="si-b dz" aria-label="${it.n} löschen">${ei('trash')}</span>`;
  return `<div class="si ${done ? 'done' : ''} ${urg ? 'urg' : ''} ${o.hover ? 'hover' : ''} ${o.focus ? 'focus' : ''}" role="listitem">
    <span class="si-ck" role="checkbox" aria-checked="${done}" aria-label="${it.n} ${done ? 'wieder öffnen' : 'abhaken'}"></span>
    <div class="si-tx"><div class="si-n"><b>${it.n}</b>${it.q ? `<span class="si-q">${it.q}</span>` : ''}${urg ? `<span class="si-u">${ei('bang')}Dringend</span>` : ''}</div>
      ${it.note && !done ? `<div class="si-note">${ei('note')}${it.note}</div>` : ''}
      <div class="si-m">${done ? ei('ok') : ''}${meta}</div></div>
    ${o.compact ? '' : `<div class="si-acts">${acts}</div>`}
  </div>`;
}
// Offene Artikel nach Bereich gruppiert (Reihenfolge wie categoryMeta)
function groupsHTML(items, o = {}) {
  return Object.keys(CAT).map(c => {
    const xs = items.filter(i => i.c === c && !i.ck);
    if (!xs.length) return '';
    return `<section class="cat"><h3><i aria-hidden="true">${CAT[c][0]}</i>${CAT[c][1]}<em>${xs.length}</em></h3>
      <div class="rows" role="list">${xs.map(i => rowHTML(i, typeof o === 'function' ? o(i) : o)).join('')}</div></section>`;
  }).join('');
}
function listTabsHTML(sel = 'w', o = {}) {
  return LISTS.map(l => `<span class="lt ${l.id === sel ? 'on' : ''}" data-acc="${ACC[l.col]}" role="tab" aria-selected="${l.id === sel}">
    <i aria-hidden="true">${l.icon}</i>${l.name}<em>${l.open}</em></span>`).join('')
    + (o.add ? `<span class="lt add">${'<svg class="icon"><use href="#i-plus"/></svg>'}${o.add}</span>` : '');
}
// Artikel-Formular (Desktop inline / Mobile-Sheet). m: { mode, n, q, c, note, urg, by, at, focus, menu }
function editorHTML(m = {}) {
  const edit = m.mode === 'edit', cat = m.c || 'OTHER';
  const chips = Object.entries(CAT).map(([k, [e, l]]) => `<span class="cc ${k === cat ? 'on' : ''}" role="radio" aria-checked="${k === cat}"><i>${e}</i>${l}</span>`).join('');
  const fld = (cls, lab, val, ph, max, f) => `<label class="fl ${cls}"><span>${lab}</span><span class="in ${f ? 'focus' : ''}">${val || `<span class="ph">${ph}</span>`}${f ? '<i class="caret"></i>' : ''}<small>${(val || '').length}/${max}</small></span></label>`;
  return `<div class="ed-hd"><div><div class="eyebrow">${edit ? `Von ${m.by} · ${m.at}` : 'Wocheneinkauf · sehen alle'}</div><h3>${edit ? 'Artikel bearbeiten' : 'Artikel hinzufügen'}</h3></div><span class="cp-x" aria-label="Schließen">${ei('x')}</span></div>
    ${fld('n', 'Was fehlt?', m.n, 'z. B. Hafermilch', 100, m.focus === 'n')}
    ${fld('q', 'Menge', m.q, 'z. B. 2 Packungen', 30, m.focus === 'q')}
    <div class="cp-l">Bereich <span>· ${CAT[cat][1]}</span></div><div class="ccs" role="radiogroup" aria-label="Bereich">${chips}</div>
    ${fld('nt', 'Notiz <em>optional</em>', m.note, 'z. B. Marke, Sorte', 300, m.focus === 'nt')}
    <div class="cp-row"><span class="urgic">${ei('bang')}</span><div><b>Dringend</b><small>Steht in seinem Bereich ganz oben</small></div><span class="switch ${m.urg ? 'on' : ''}" role="switch" aria-checked="${!!m.urg}"><i></i></span></div>
    <div class="cp-ft">${edit ? `<span class="btn danger-t">${ei('trash')}Löschen</span>` : ''}<span class="spacer"></span><span class="btn">Abbrechen</span><span class="btn primary">${edit ? 'Speichern' : '<svg class="icon"><use href="#i-plus"/></svg>Hinzufügen'}</span></div>`;
}
function toastHTML(text, sec = 4) {
  return `<div class="toast" role="status"><span class="t" style="--s:'${sec}'"></span><span class="tx">${text}</span><span class="undo">${ei('undo')}Rückgängig</span></div>`;
}
// Formular „Neue Einkaufsliste“ (nur ADMIN/PARENT). m: { n, icon, acc }
function listFormHTML(m = {}) {
  const icon = m.icon || '🛒', acc = m.acc || 'sage';
  const ics = LIST_ICONS.map(e => `<span class="ict ${e === icon ? 'on' : ''}" role="radio" aria-checked="${e === icon}">${e}</span>`).join('');
  const sws = Object.keys(ACC_LABEL).map(k => `<span class="lsw ${k === acc ? 'on' : ''}" data-acc="${k}" role="radio" aria-label="${ACC_LABEL[k]}">${k === acc ? ei('ok') : ''}</span>`).join('');
  return `<div class="ed-hd"><div><div class="eyebrow">Für die ganze Familie</div><h3>Neue Einkaufsliste</h3></div><span class="cp-x" aria-label="Schließen">${ei('x')}</span></div>
    <label class="fl"><span>Name der Liste</span><span class="in focus">${m.n || ''}<i class="caret"></i><small>${(m.n || '').length}/60</small></span></label>
    <div class="cp-l">Symbol</div><div class="icts" role="radiogroup" aria-label="Symbol">${ics}</div>
    <div class="cp-l">Farbe <span>· ${ACC_LABEL[acc]}</span></div><div class="lsws" role="radiogroup" aria-label="Farbe">${sws}</div>
    <div class="cp-l">Vorschau</div><div class="ltabs"><span class="lt on" data-acc="${acc}"><i>${icon}</i>${m.n || 'Neue Liste'}<em>0</em></span></div>
    <div class="cp-ft"><span class="spacer"></span><span class="btn">Abbrechen</span><span class="btn primary">Liste anlegen</span></div>`;
}
