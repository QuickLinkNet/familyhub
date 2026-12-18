// Kartenkasten – Bausteine für kartenkasten*.html (nur Referenz, nicht 1:1 Code). Braucht aufgaben.js + kartenkasten-daten.js.
// ?state= (leer) | auswahl | eigen | bild | regeln | lob · ?as=paul (Kind) · ?theme=dark (Abend)
const ST = Q.get('state') || '', KID = Q.get('as') === 'paul', WHO = 'Paul';
const STAR = ic('star');
const KIDS = ['Paul', 'Lina', 'Ida'];

/* ---------- Karte ---------- */
// o: { sel, on, big }
function cardHTML(c, o = {}) {
  const rule = gOf(c.g).rule;
  return `<div class="kk ${o.sel ? 'sel' : ''} ${o.big ? 'big' : ''}" data-acc="${c.acc}" role="checkbox" aria-checked="${!!o.sel}" aria-label="${c.t}${o.on ? `, hat ${WHO} schon` : ''}">
    ${o.sel ? `<span class="kk-sel" aria-hidden="true">${ei('ok')}</span>` : ''}${o.on ? `<span class="kk-on" aria-hidden="true">${ei('ok')}${WHO}</span>` : ''}
    <span class="kk-pic" aria-hidden="true">${c.i}</span><b>${c.t}</b>
    ${rule ? `<span class="kk-st r">Regel</span>` : `<span class="kk-st">${STAR}${c.st}</span>`}${c.own ? '<span class="kk-own">Eigene</span>' : ''}</div>`;
}
const onB = c => (ON_BOARD[WHO] || []).includes(c.t);
const gridHTML = (g, sel = []) => CARDS.filter(c => c.g === g).concat(EIGENE.filter(c => c.g === g)).map(c => cardHTML(c, { sel: sel.includes(c.t), on: onB(c) })).join('')
  + `<button class="kk add" type="button">${ic('plus')}<b>Eigene Karte</b><small>Text und Bild selbst wählen</small></button>`;

/* ---------- Register (Gruppen) ---------- */
function railHTML(act, o = {}) {
  const n = g => CARDS.filter(c => c.g === g).length + EIGENE.filter(c => c.g === g).length;
  const sel = g => o.sel ? SEL.map(byT).filter(c => c.g === g).length : 0;
  const row = g => `<a class="rr ${g.k === act ? 'on' : ''}" data-acc="${g.acc}" role="tab" aria-selected="${g.k === act}"><i class="sw" aria-hidden="true"></i><span class="re" aria-hidden="true">${g.i}</span><b>${g.t}</b>${sel(g.k) ? `<em class="ns">${sel(g.k)}</em>` : `<em>${n(g.k)}</em>`}</a>`;
  return `<div class="rail" role="tablist" aria-label="Gruppen" aria-orientation="${o.h ? 'horizontal' : 'vertical'}">${o.h ? '' : `<a class="rr all" role="tab" aria-selected="false"><i class="sw" aria-hidden="true"></i><span class="re" aria-hidden="true">🗃️</span><b>Alle Karten</b><em>${CARDS.length + EIGENE.length}</em></a>`}
    ${GROUPS.map(row).join('')}${o.h ? '' : `<a class="rr own" role="tab" aria-selected="false"><i class="sw" aria-hidden="true"></i><span class="re" aria-hidden="true">✏️</span><b>Eigene Karten</b><em>${EIGENE.length}</em></a>`}</div>`;
}
const searchHTML = ph => `<div class="ksearch">${ic('search')}<span class="ph">${ph || 'Karte suchen, z. B. Zähne'}</span></div>`;
const boardForHTML = () => `<div class="bfor"><span>Häkchen zeigen für</span>${KIDS.map(k => `<span class="pc ${k === WHO ? 'on' : ''}" role="radio" aria-checked="${k === WHO}">${av(k)}${k}</span>`).join('')}</div>`;
const groupHeadHTML = (g, sel) => { const G = gOf(g); return `<div class="ghd" data-acc="${G.acc}"><span class="gb" aria-hidden="true">${G.i}</span><div><h2>${G.t}</h2><small>${CARDS.filter(c => c.g === g).length + EIGENE.filter(c => c.g === g).length} Karten · ${(ON_BOARD[WHO] || []).filter(t => byT(t)?.g === g).length} davon hat ${WHO} schon</small></div>${sel ? `<span class="spacer"></span><span class="selc">${ei('ok')}${sel} ausgewählt</span>` : ''}</div>`; };

/* ---------- Rechte Spalte: nichts ausgewählt ---------- */
function idleHTML() {
  const mine = (ON_BOARD[WHO] || []).map(byT);
  return `<div class="glass card"><div class="card-h"><span class="ic">${ei('ok')}</span><h3>Ausgewählt</h3><span class="spacer"></span><em class="cnt0">0</em></div>
      <div class="idle"><span aria-hidden="true">🗂️</span><p>Tippe Karten an. Danach wählst du, <b>für wen</b> und <b>wie oft</b>.</p></div></div>
    <div class="glass card"><div class="card-h">${av(WHO)}<h3>Auf ${WHO}s Tafel</h3><span class="spacer"></span><em class="cnt0">${mine.length}</em></div>
      <div class="mini">${mine.map(c => `<span data-acc="${c.acc}" title="${c.t}"><i aria-hidden="true">${c.i}</i>${c.t}</span>`).join('')}</div></div>
    <div class="glass card rulec" data-acc="navy"><div class="card-h"><span class="ic">💛</span><h3>Benehmen wird zur Regel</h3></div>
      <p>Karten aus <b>Benehmen</b> werden keine Aufgaben zum Abhaken. Sie kommen zu euren <b>Familienregeln</b>. Klappt es gut, lobt ihr mit einem Stern.</p><span class="link">Zu den Regeln${ic('right')}</span></div>`;
}

/* ---------- „Für wen?“ (nach der Auswahl) ---------- */
const stepper = n => `<span class="stp2"><i aria-label="weniger">−</i><b>${STAR}${n}</b><i aria-label="mehr">+</i></span>`;
function forWhoHTML(o = {}) {
  const cs = SEL.map(byT), as = o.as || 'rep';
  const asT = [['once', 'cal', 'Einmal'], ['rep', 'repeat', 'Regelmäßig'], ['rt', 'sun', 'In Routine']];
  const days = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((d, i) => `<span class="pc t ${[0, 2, 4].includes(i) ? 'on' : ''}" role="checkbox" aria-checked="${[0, 2, 4].includes(i)}">${d}</span>`).join('');
  return `<div class="ed-hd"><div><div class="eyebrow">${cs.length} Karten ausgewählt</div><h3>Für wen?</h3></div><span class="cp-x" aria-label="Auswahl schließen">${ei('x')}</span></div>
    <div class="pk fw" style="margin-top:14px" role="group" aria-label="Für wen">${KIDS.map(k => `<span class="pc ${k === WHO ? 'on' : ''}" role="checkbox" aria-checked="${k === WHO}">${av(k)}${k}</span>`).join('')}<span class="pc t">${ic('users')}Alle</span></div>
    <div class="cp-l">Als …</div><div class="seg3" role="radiogroup" aria-label="Als">${asT.map(([k, i, t]) => `<span class="${k === as ? 'on' : ''}" role="radio" aria-checked="${k === as}">${i === 'cal' ? ic(i) : ei(i)}${t}</span>`).join('')}</div>
    <div class="cp-l">An diesen Tagen</div><div class="pk">${days}</div>
    <div class="cp-l">Sterne pro Karte <span>· Vorschlag aus der Karte</span></div>
    <div class="sls">${cs.map(c => `<div class="sl" data-acc="${c.acc}"><span class="kk-pic" aria-hidden="true">${c.i}</span><b>${c.t}</b>${stepper(c.st)}<span class="si-b" aria-label="${c.t} abwählen">${ei('x')}</span></div>`).join('')}</div>
    <div class="hint">${ic('help')}Erscheint Mo, Mi und Fr in ${WHO}s Aufgaben. Routinen-Schritte haben keine eigenen Sterne.</div>
    <div class="cp-ft"><span class="btn">Zurück</span><span class="spacer"></span><span class="btn primary">${ic('plus')}${cs.length} Aufgaben für ${WHO}</span></div>`;
}

/* ---------- Bild-Auswahl ---------- */
// sel: gewähltes Emoji · o: { tab, none }
function pickerHTML(sel, o = {}) {
  const tab = o.tab || 'Vorschläge', list = [...(PICK[tab] || RECENT)];
  return `<div class="pkr"><div class="ksearch sm">${ic('search')}<span class="ph">Bild suchen, z. B. Hund</span></div>
    <div class="pkr-t" role="tablist">${['Vorschläge', 'Zuletzt', ...Object.keys(PICK).slice(1)].map(t => `<span class="${t === tab ? 'on' : ''}" role="tab" aria-selected="${t === tab}">${t}</span>`).join('')}</div>
    <div class="pkr-g" role="radiogroup" aria-label="Bild">${list.map(e => `<span class="${e === sel ? 'on' : ''}" role="radio" aria-checked="${e === sel}">${e}</span>`).join('')}${o.none ? `<span class="none" role="radio" aria-checked="false">Ohne</span>` : ''}</div></div>`;
}
// „Eigene Karte“: Vorschau links, Felder rechts
function ownCardHTML(o = {}) {
  const c = EIGENE[0];
  const grp = GROUPS.map(g => `<span class="pc t gch ${g.k === c.g ? 'on' : ''}" data-acc="${g.acc}" role="radio" aria-checked="${g.k === c.g}"><i aria-hidden="true"></i>${g.t}</span>`).join('');
  return `<div class="ed-hd"><div><div class="eyebrow">Kommt in euren Kartenkasten</div><h3>Eigene Karte</h3></div><span class="cp-x" aria-label="Schließen">${ei('x')}</span></div>
    <div class="ownd"><div class="prev"><div class="cp-l">So sieht sie aus</div>${cardHTML(c, { big: 1 })}<small>Das Bild hilft beim Erkennen. Der Text ist das, was zählt.</small></div>
    <div class="of"><label class="fl"><span>Was steht auf der Karte?</span><span class="in focus"><span>${c.t}</span><i class="caret"></i><small>${c.t.length}/40</small></span></label>
      <div class="cp-l">Bild</div>${pickerHTML(c.i, { tab: 'Tiere' })}
      <div class="cp-l">Gruppe</div><div class="pk">${grp}</div>
      ${o.short ? '' : `<div class="cp-l">Sterne-Vorschlag</div><div class="pk">${[1, 2, 3, 5].map(n => `<span class="pc t s ${n === c.st ? 'on' : ''}" role="radio">${STAR}${n}</span>`).join('')}</div>`}</div></div>
    <div class="cp-ft"><span class="btn">Abbrechen</span><span class="spacer"></span><span class="btn">Nur speichern</span><span class="btn primary">${ei('ok')}Speichern und auswählen</span></div>`;
}
// Aufgaben-Dialog mit Bild (Bestand: taskFormHTML in aufgaben.js, neu: Bild-Knopf + Auswahl)
function picTaskHTML(o = {}) {
  const people = ['Paul', 'Lina', 'Ida', 'Miriam', 'Jonas'].map(n => `<span class="pc ${n === 'Paul' ? 'on' : ''}" role="radio" aria-checked="${n === 'Paul'}">${av(n)}${n}</span>`).join('');
  return `<div class="ed-hd"><div><div class="eyebrow">Angelegt von Jonas · Mo 7. Dez</div><h3>Aufgabe bearbeiten</h3></div><span class="cp-x" aria-label="Schließen">${ei('x')}</span></div>
    <div class="ptr"><span class="picb" role="button" aria-expanded="true" aria-label="Bild ändern, gewählt: Topfpflanze"><span aria-hidden="true">🪴</span><i>${ei('edit')}</i></span>
      <label class="fl"><span>Bild und Titel</span><span class="in"><span>Blumen gießen</span><small>13/140</small></span></label></div>
    <div class="pop">${pickerHTML('🪴', { none: 1 })}<div class="pop-f">${ic('help')}Vorschläge passen zum Titel. „Ohne“ zeigt wieder das Häkchen allein.</div></div>
    ${o.short ? '' : `<div class="cp-l">Für wen?</div><div class="pk">${people}</div>`}
    <div class="cp-l">Sterne als Belohnung</div><div class="pk">${[0, 1, 2, 3, 5].map(n => `<span class="pc t s ${n === 1 ? 'on' : ''}" role="radio">${n ? STAR + n : 'Keine'}</span>`).join('')}</div>
    <div class="cp-ft"><span class="btn danger-t">${ei('trash')}Löschen</span><span class="spacer"></span><span class="btn">Abbrechen</span><span class="btn primary">Speichern</span></div>`;
}
const kkToast = (b, s, n = 5) => `<div class="toast" role="status"><span class="t" style="--s:'${n}'"></span><span class="tx"><b>${b}</b>${s ? `<small>${s}</small>` : ''}</span><span class="undo">${ei('undo')}Rückgängig</span></div>`;
