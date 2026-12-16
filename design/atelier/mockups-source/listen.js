// Listen „Das Heft“ – Daten und Bausteine für listen*.html (nur Referenz, nicht 1:1 Code)
// ?theme=dark · ?as=paul (Kind) · ?state=add|filter|menu|neu|punkt|weg|toast|fertig|empty|load|error
(function () {
  const q = new URLSearchParams(location.search); window.Q = q;
  if (q.get('theme') === 'dark') { document.documentElement.classList.add('dark'); document.write('<link rel="stylesheet" href="dark.css">'); }
  const s = {
    edit: '<path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12.5c.1.8.7 1.5 1.6 1.5h6.8c.9 0 1.5-.7 1.6-1.5L18 7M9 7V4.5c0-.3.2-.5.5-.5h5c.3 0 .5.2.5.5V7"/>',
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>', lock: '<rect x="5" y="10.5" width="14" height="9.5" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
    two: '<circle cx="8" cy="8.5" r="3"/><circle cx="16" cy="8.5" r="3"/><path d="M2.5 19.500c.5-3.500 2.700-5.500 5.500-5.500 1.600 0 3 .6 4 1.800 1-1.200 2.400-1.800 4-1.800 2.800 0 5 2 5.500 5.500"/>',
    broom: '<path d="M19 4l-7.500 7.500M9 10l5 5-2.500 5.500H4.500L4 13.500z"/>', again: '<path d="M4.500 12a7.500 7.500 0 1 0 2.400-5.500L4.500 8.700M4.500 4v4.700h4.700"/>'
  };
  document.write(`<svg width="0" height="0" style="position:absolute">${Object.entries(s).map(([k, d]) => `<symbol id="e-${k}" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${d}</g></symbol>`).join('')}</svg>`);
  window.ei = n => `<svg class="icon"><use href="#e-${n}"/></svg>`;
})();
const KID = Q.get('as') === 'paul', ME = KID ? 'Paul' : 'Jonas', ST = Q.get('state') || '', MOB = /mobile/.test(location.pathname), DESK = /listen\.html/.test(location.pathname);
const ACC = { Jonas: 'clay', Miriam: 'plum', Lina: 'dove', Paul: 'sage', Ida: 'butter' };
const av = n => `<span class="avatar" data-acc="${ACC[n]}" style="--c:var(--av)" title="${n}">${n[0]}</span>`;
const DOO = '<svg class="doodle" viewBox="0 0 200 24" style="left:-4px;right:-6px;bottom:-12px;width:104%;height:16px;stroke:#c98b6b;stroke-width:3.2"><path d="M4 14c22-8 40-8 58-2s38 7 58 0 40-9 76-2"/></svg>';
const H1 = `Damit nichts <em>untergeht.${DOO}</em>`;
const VI = { FAMILY: 'Ganze Familie', ADULTS: 'Nur Erwachsene', PRIVATE: 'Nur für mich' }, vi = v => v === 'FAMILY' ? ic('users') : ei(v === 'ADULTS' ? 'two' : 'lock');
// Reihenfolge wie die API: zuletzt geändert zuerst
const LISTS = [
  { n: 'Skiurlaub packen', i: '🧳', a: 'teal', v: 'FAMILY', o: 9 }, { n: 'Adventsfeier', i: '🎉', a: 'plum', v: 'FAMILY', o: 3 },
  KID ? { n: 'Mein Wunschzettel', i: '🎁', a: 'butter', v: 'PRIVATE', o: 3 } : { n: 'Geschenkideen', i: '🎁', a: 'rose', v: 'ADULTS', o: 4 },
  { n: 'Reparaturen', i: '🛠️', a: 'stone', v: 'FAMILY', o: 2 }, ...(KID ? [] : [{ n: 'Bücher für mich', i: '💡', a: 'butter', v: 'PRIVATE', o: 3 }]), { n: 'Garten im Frühling', i: '🌱', a: 'sage', v: 'FAMILY', o: 0 },
];
const FERT = ST === 'fertig', CUR = LISTS[0];
const OP0 = [['Skibrillen', 'Liegen im Keller, blaue Kiste', 'Jonas'], ['Schneehosen und Handschuhe', '', 'Miriam'], ['Reiseapotheke', 'Pflaster nachkaufen', 'Miriam'], ['Kartenspiele für abends', '', 'Paul'], ['Ladekabel', '', ''], ['Hasi', 'Ohne ihn fahren wir nicht los', 'Ida'], ['Hörbücher für die Fahrt', '', 'Lina'], ['Snacks für unterwegs', '', ''], ['Schlüssel bei den Nachbarn abgeben', '', 'Jonas']];
const DN0 = [['Unterkunft bestätigen', 'Miriam', 'heute, 14:20'], ['Winterreifen prüfen', 'Jonas', 'gestern'], ['Skihelme', 'Lina', 'gestern'], ['Schlitten', 'Paul', 'Montag'], ['Skikurs buchen', 'Miriam', 'Sonntag']];
if (ST === 'toast') { const x = OP0.shift(); DN0.unshift([x[0], ME, 'gerade eben']); }
const FIL = ST === 'filter' ? 'Miriam' : '', OPEN = OP0.filter(o => !FIL || o[2] === FIL), DONE = FERT ? [...OP0.map(o => [o[0], o[2] || 'Jonas', 'heute']), ...DN0] : DN0, ALL = OP0.length + DN0.length;
CUR.o = FERT ? 0 : OP0.length;
const SUM = LISTS.reduce((s, l) => s + l.o, 0), EB = `${LISTS.length} Listen · ${SUM} offen`;
const cover = (l, on) => `<button class="cov ${on ? 'on' : ''}" data-acc="${l.a}" aria-pressed="${!!on}"><span class="lab"><i>${l.i}</i><span><b>${l.n}</b><small>${l.v === 'FAMILY' ? (l.o ? 'für alle' : 'alles erledigt') : vi(l.v) + (l.v === 'PRIVATE' ? 'nur für dich' : 'Erwachsene')}</small></span><em>${l.o || ei('ok')}</em></span></button>`;
const newL = `<button class="newl">${ic('plus')}Neue Liste</button>`;
const rings = (c, k) => `<div class="rings ${c}" aria-hidden="true">${'<i></i>'.repeat(k)}</div>`;
// Das Heft gehört Jonas: Paul darf abhaken und ergänzen, aber nicht verwalten
const head = () => `<div class="bh2"><span class="ico">${CUR.i}</span><div><h2>${CUR.n}</h2><p>Abfahrt am 27. Dezember um sechs Uhr früh.</p></div>${KID ? '' : `<button class="mb" aria-label="Liste verwalten">${ic('more')}</button>`}</div>`;
const vis = () => `<span class="vis">${vi(CUR.v)}${VI[CUR.v]}</span>`;
const quick = () => ST === 'add' ? `<div class="qa fo">${ic('plus')}<span class="ph"><b>Thermoskanne</b><i class="caret"></i></span><span class="who">${av('Miriam')}${MOB ? '' : 'Miriam'}</span><span class="btn primary">${MOB ? ei('ok') : 'Hinzufügen'}</span></div>` : `<div class="qa">${ic('plus')}<span class="ph">Was kommt noch drauf?</span><span class="who" aria-label="Für alle gemeinsam">${ic('users')}${MOB ? '' : 'Gemeinsam'}</span></div>`;
const row = (o, i) => { const h = DESK && i === 2 && !ST && !KID; return `<div class="rw ${h ? 'hov' : ''}"><button class="kr" aria-label="${o[0]} abhaken"><i></i></button><div class="tx"><b>${o[0]}</b>${o[1] ? `<small>${o[1]}</small>` : ''}</div>${h ? `<span class="ed">${ei('edit')}</span>` : ''}${o[2] ? av(o[2]) : ''}</div>`; };
const drow = d => `<div class="rw ab"><button class="kr" aria-label="${d[0]} wieder öffnen"><i>${ei('ok')}</i></button><div class="tx"><b>${d[0]}</b><small>${d[1]} · ${d[2]}</small></div></div>`;
const who = () => { const c = n => OP0.filter(o => o[2] === n).length; return `<div class="fw" role="group" aria-label="Nach Person filtern"><button class="fp t ${FIL ? '' : 'on'}">Alle <em>${OP0.length}</em></button><button class="fp"><span class="grp">${ic('users')}</span>Gemeinsam <em>${c('')}</em></button>${Object.keys(ACC).filter(c).map(n => `<button class="fp ${FIL === n ? 'on' : ''}">${av(n)}${n} <em>${c(n)}</em></button>`).join('')}</div>`; };
const prog = () => `<div class="pg"><b>${DONE.length}</b><span>von ${ALL} Punkten<br>sind geschafft</span></div><div class="tr2" role="progressbar" aria-valuenow="${DONE.length}" aria-valuemax="${ALL}"><i style="width:${DONE.length / ALL * 100}%"></i></div>`;
const tidy = `<button class="btn sm2">${ei('broom')}Wegräumen</button>`;
const yay = () => `<div class="yay"><div class="e">🧳</div><h3>Alles <em>geschafft!</em></h3><p>Alle ${ALL} Punkte sind abgehakt. Für das nächste Mal könnt ihr die Liste wieder von vorn beginnen.</p><span class="btn primary">${ei('again')}Nochmal benutzen</span></div>`;
const hd = (e, t) => `<div class="ed-hd"><div><div class="eyebrow">${e}</div><h3>${t}</h3></div><span class="cp-x" aria-label="Schließen">${ei('x')}</span></div>`;
const fld = (l, v, c = '') => `<label class="fl"><span>${l}</span><span class="in ${c}">${v}</span></label>`;
const COL = [['teal', 'See'], ['sage', 'Salbei'], ['clay', 'Ton'], ['dove', 'Taube'], ['stone', 'Stein'], ['plum', 'Pflaume'], ['butter', 'Butter'], ['rose', 'Rose']];
const listForm = () => `${hd('Listen', 'Neue Liste')}<div class="lf"><div class="pv" data-acc="clay"><span class="cov"><span class="lab"><i>🏠</i><span><b>Ferienhaus im Sommer</b></span></span></span></div><div>${fld('Name', 'Ferienhaus im Sommer<i class="caret"></i>', 'focus')}${fld('Beschreibung', '<span class="plh">freiwillig</span>')}</div></div>
 <div class="cp-l">Symbol</div><div class="ics" role="radiogroup">${['📋', '🧳', '🏠', '🎉', '💡', '🎁', '🛠️', '🌱'].map(i => `<span class="${i === '🏠' ? 'on' : ''}" role="radio">${i}</span>`).join('')}</div>
 <div class="cp-l">Farbe · Ton</div><div class="cols" role="radiogroup">${COL.map(([k, l]) => `<span class="cw ${k === 'clay' ? 'on' : ''}" data-acc="${k}" role="radio" aria-label="${l}"><i>${k === 'clay' ? ei('ok') : ''}</i></span>`).join('')}</div>
 <div class="cp-l">Wer sieht es?</div><div class="vg" role="radiogroup"><span class="vo on">${ic('users')}<b>Alle</b><small>Die ganze Familie schreibt mit.</small></span>${KID ? '' : `<span class="vo">${ei('two')}<b>Erwachsene</b><small>Gut für Überraschungen.</small></span>`}<span class="vo">${ei('lock')}<b>Nur ich</b><small>Niemand sonst sieht es.</small></span></div>
 <div class="cp-ft"><span class="spacer"></span><span class="btn">Abbrechen</span><span class="btn primary">Anlegen</span></div>`;
const itemForm = () => `${hd(CUR.n, 'Punkt bearbeiten')}${fld('Was?', 'Reiseapotheke')}${fld('Notiz', 'Pflaster nachkaufen', 'ta2')}<div class="cp-l">Wer kümmert sich?</div><div class="pk" role="radiogroup"><span class="pc t">Gemeinsam</span>${Object.keys(ACC).map(n => `<span class="pc ${n === 'Miriam' ? 'on' : ''}">${av(n)}${n}</span>`).join('')}</div><div class="cp-ft"><span class="btn danger-t">${ei('trash')}Löschen</span><span class="spacer"></span><span class="btn">Abbrechen</span><span class="btn primary">Speichern</span></div>`;
const delForm = () => `${hd('Listen', 'Liste löschen?')}<p class="dtx">„${CUR.n}“ verschwindet mit allen ${ALL} Punkten für die ganze Familie. Das lässt sich nicht rückgängig machen.</p><div class="cp-ft"><span class="btn danger-t">${ei('trash')}Löschen</span><span class="spacer"></span><span class="btn primary">Behalten</span></div>`;
const menu = () => `<span>${ei('edit')}Liste bearbeiten</span><span>${ei('again')}Alles wieder öffnen</span><span class="danger-t">${ei('trash')}Liste löschen</span>`;
const DK = { neu: listForm, punkt: itemForm, weg: delForm }[ST], TOAST = `<div class="toast" role="status"><span class="t" style="--s:'4'"></span><span class="tx"><b>Skibrillen</b> abgehakt</span><span class="undo">${ei('undo')}Rückgängig</span></div>`;
const emptyL = `<div class="mt"><div class="emj">📒</div><h2>Das Regal ist noch leer.</h2><p>Packliste, Projekt oder nur für dich:<br>Jedes Thema bekommt seine eigene Liste.</p><span class="btn primary">${ic('plus')}Erste Liste anlegen</span></div>`;
const errL = `<div class="mt"><div class="emj">🔌</div><h2>Das hat nicht geklappt.</h2><p>Die Listen konnten nicht geladen werden.</p><span class="btn primary">Nochmal versuchen</span></div>`;
