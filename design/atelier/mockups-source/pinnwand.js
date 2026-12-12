// Pinnwand – gemeinsame Bausteine für pinnwand*.html (nur Referenz, nicht 1:1 Code)
// URL-Parameter: ?theme=dark  → Abendmodus (lädt dark.css + html.dark)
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
    pin2: '<path d="M9 3h6l-1 6 3 3v2H7v-2l3-3zM12 14v7"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
  };
  document.write(`<svg width="0" height="0" style="position:absolute">${Object.entries(s).map(([k, d]) =>
    `<symbol id="p-${k}" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</g></symbol>`).join('')}</svg>`);
  window.pi = (n, cls = '') => `<svg class="icon ${cls}"><use href="#p-${n}"/></svg>`;
})();

// Gespeicherter Wert (DB/API bleibt unverändert) → Papierfarbe im Atelier
const PAPER = {
  '#CB8B33': 'butter', '#D6855F': 'ton', '#C85C5C': 'rose',
  '#4F8A62': 'salbei', '#5B7DB1': 'taube', '#9B6BB1': 'pflaume',
};
const PAPER_LABEL = { butter: 'Butter', ton: 'Ton', rose: 'Rose', salbei: 'Salbei', taube: 'Taube', pflaume: 'Pflaume' };
// Symbol (DB) → Art (Kategorie) für Anzeige + Filter
const KIND = {
  '📌': 'Hinweis', '💬': 'Nachricht', '❤️': 'Liebe Grüße', '💡': 'Idee',
  '🏫': 'Schule', '🛒': 'Einkauf', '🎉': 'Feier', '🏠': 'Zuhause',
};
const M = {
  Jonas: { c: 'var(--m-jonas)', role: 'Elternteil · Admin' }, Miriam: { c: 'var(--m-miriam)', role: 'Elternteil' },
  Paul: { c: 'var(--m-paul)', role: 'Kind' }, Lina: { c: 'var(--m-lina)', role: 'Kind' }, Ida: { c: 'var(--m-ida)', role: 'Kind' },
};
// Demo-Familie · „heute“ = Mi 9. Dezember, 15:42
const NOTES = [
  { id: 1, i: '🏫', col: '#CB8B33', imp: true, t: 'Turnbeutel für Paul', b: 'Donnerstag ist Schwimmen – Badehose und Handtuch mit einpacken!', by: 'Miriam', at: 'heute 07:12', until: 'bis Do' },
  { id: 2, i: '🏠', col: '#D6855F', imp: true, t: 'Handwerker kommt Freitag', b: 'Zwischen 8 und 10 Uhr – bitte jemand zu Hause sein.', by: 'Jonas', at: 'gestern 19:40', until: 'bis Fr' },
  { id: 3, i: '❤️', col: '#C85C5C', t: 'Für Mama', b: 'Danke für die Pfannkuchen heute früh!', by: 'Lina', at: 'heute 08:03' },
  { id: 4, i: '🛒', col: '#4F8A62', t: 'Wir brauchen Kerzen', b: 'Für den Adventskranz – vier rote, bitte nicht die duftenden.', by: 'Miriam', at: 'heute 11:30' },
  { id: 5, i: '💡', col: '#5B7DB1', t: 'Filmabend am Samstag?', b: 'Ich bin für den mit dem Schneemann. Popcorn mache ich!', by: 'Paul', at: 'vor 51 Min.' },
  { id: 6, i: '🎉', col: '#9B6BB1', t: 'Weihnachtsfeier in der Kita', b: 'Mittwoch, 16. Dezember um 15 Uhr. Wer backt Muffins mit Ida?', by: 'Jonas', at: 'Mo 18:20' },
  { id: 7, i: '💬', col: '#CB8B33', t: 'Oma ruft Sonntag an', b: 'So gegen 11 – alle ans Tablet!', by: 'Miriam', at: 'Mo 09:15', edited: true },
  { id: 8, i: '🏫', col: '#5B7DB1', t: 'Lesezeit 20 Minuten', b: 'Lina: jeden Abend vorm Schlafen. Lesepass unterschreiben lassen.', by: 'Miriam', at: '2. Dez.', until: 'läuft heute ab', soon: true },
  { id: 9, i: '📌', col: '#4F8A62', t: 'Ersatzschlüssel', b: 'Hängt jetzt am Haken neben der Garderobe.', by: 'Jonas', at: '3. Dez.' },
];
const TILT = [-1.2, .9, -.6, 1.1, -.9, .5, -.4, 1.2, -1];

// Ein Zettel. o: { me, role, menu: 'faint'|'open'|'hover', compact, clamp }
function noteHTML(n, o = {}) {
  const p = PAPER[n.col], who = M[n.by];
  const mine = o.me === n.by, can = o.role === 'parent' || mine;
  const menu = !o.compact && can && o.menu !== 'none'
    ? `<button class="pn-menu ${o.menu === 'open' || o.menu === 'hover' ? 'on' : ''}" aria-label="Aktionen für ${n.t}"><svg class="icon"><use href="#i-more"/></svg></button>` : '';
  const pop = o.menu === 'open' ? `<div class="pn-pop glass"><span>${pi('edit')}Bearbeiten</span><span class="danger">${pi('trash')}Abnehmen</span></div>` : '';
  const chip = n.until ? `<span class="pn-chip ${n.soon ? 'soon' : ''}"><svg class="icon"><use href="#i-clock"/></svg>${n.until}</span>` : '';
  return `<article class="pn ${n.imp ? 'imp' : ''} ${o.compact ? 'compact' : ''} ${o.menu === 'hover' || o.menu === 'open' ? 'hover' : ''}" data-paper="${p}" style="--r:${o.flat ? 0 : TILT[(n.id - 1) % TILT.length]}deg">
    ${n.imp ? '<span class="pn-pin" aria-hidden="true"></span>' : ''}
    <div class="pn-hd"><span class="pn-ic" aria-hidden="true">${n.i}</span><span class="pn-kind">${KIND[n.i]}</span>${n.imp ? '<span class="pn-imp">Wichtig</span>' : ''}${menu}</div>
    <h4>${n.t}</h4>
    <p class="pn-body" ${o.clamp ? `style="-webkit-line-clamp:${o.clamp}"` : ''}>${n.b}</p>
    <footer class="pn-ft"><span class="avatar" style="--c:${who.c}">${n.by[0]}</span>
      <span class="pn-by"><b>${n.by}</b><time>${n.at}${n.edited ? ' · bearbeitet' : ''}</time></span>${chip}</footer>
    ${pop}
  </article>`;
}
// Spalten zeilenweise befüllen (1→Spalte 1, 2→Spalte 2 …), damit „Wichtig“ oben links beginnt
function masonry(el, notes, cols, o) {
  const c = Array.from({ length: cols }, () => []);
  notes.forEach((n, i) => c[i % cols].push(noteHTML(n, typeof o === 'function' ? o(n) : o)));
  el.style.setProperty('--cols', cols);
  el.innerHTML = c.map(x => `<div class="pn-col">${x.join('')}</div>`).join('');
}
// Formular „Zettel anpinnen“ / „Zettel bearbeiten“ (Panel Desktop, Bottom-Sheet Mobile)
function composerHTML(m = {}) {
  const edit = m.mode === 'edit', paper = m.paper || 'butter', kind = m.kind || '🏫';
  const kinds = Object.entries(KIND).map(([e, l]) => `<span class="kc ${e === kind ? 'on' : ''}" role="radio" aria-checked="${e === kind}"><i>${e}</i>${l}</span>`).join('');
  const sw = Object.keys(PAPER_LABEL).map(k => `<span class="sw ${k === paper ? 'on' : ''}" data-paper="${k}" role="radio" aria-label="${PAPER_LABEL[k]}">${k === paper ? pi('ok') : ''}</span>`).join('');
  return `<div class="cp-hd"><div><div class="eyebrow">${edit ? 'Von ' + m.by + ' · ' + m.at : 'Sehen alle in der Familie'}</div><h3>${edit ? 'Zettel bearbeiten' : 'Neuer Zettel'}</h3></div><span class="cp-x" aria-label="Schließen">${pi('x')}</span></div>
  <div class="cp-paper pn" data-paper="${paper}" style="--r:0deg">${m.imp ? '<span class="pn-pin"></span>' : ''}
    <div class="pn-hd"><span class="pn-ic">${kind}</span><span class="pn-kind">${KIND[kind]}</span></div>
    <div class="cp-in t ${m.focus === 't' ? 'focus' : ''}">${m.t || '<span class="ph">Kurzer Titel</span>'}<small>${(m.t || '').length}/80</small></div>
    <div class="cp-in b ${m.focus === 'b' ? 'focus' : ''}">${m.b || '<span class="ph">Was sollen alle wissen?</span>'}${m.focus === 'b' ? '<i class="caret"></i>' : ''}<small>${(m.b || '').length}/800</small></div>
  </div>
  <div class="cp-l">Art</div><div class="kinds" role="radiogroup" aria-label="Art">${kinds}</div>
  <div class="cp-l">Farbe <span>· ${PAPER_LABEL[paper]}</span></div><div class="sws" role="radiogroup" aria-label="Farbe">${sw}</div>
  <div class="cp-row"><span class="cp-pinic">${pi('pin2')}</span><div><b>Wichtig</b><small>Ganz oben anpinnen</small></div><span class="switch ${m.imp ? 'on' : ''}" role="switch" aria-checked="${!!m.imp}"><i></i></span></div>
  <div class="cp-l">Sichtbar bis</div><div class="until">${['Immer', 'Morgen', 'Sonntag', 'Datum …'].map((u, i) => `<span class="${i === (m.until ?? 0) ? 'on' : ''}">${i === 3 && m.date ? m.date : u}</span>`).join('')}</div>
  <div class="cp-ft">${edit ? `<span class="btn danger-t">${pi('trash')}Abnehmen</span>` : ''}<span class="spacer"></span><span class="btn">Abbrechen</span><span class="btn primary">${edit ? 'Speichern' : pi('pin2') + 'Anpinnen'}</span></div>`;
}
