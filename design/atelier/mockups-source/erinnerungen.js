// Erinnerungen „Fotoabzüge“ – Daten und Bausteine für erinnerungen*.html (nur Referenz, nicht 1:1 Code)
// ?seite=alben|album · ?theme=dark · ?as=paul (Kind) · ?state=… · Fotos: gezeichnete Beispiele aus bilder/
(function () {
  const q = new URLSearchParams(location.search); window.Q = q;
  if (q.get('theme') === 'dark') { document.documentElement.classList.add('dark'); document.write('<link rel="stylesheet" href="dark.css">'); }
  const s = {
    edit: '<path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12.5c.1.8.7 1.5 1.6 1.5h6.8c.9 0 1.5-.7 1.6-1.5L18 7M9 7V4.5c0-.3.2-.5.5-.5h5c.3 0 .5.2.5.5V7"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>', ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', more: '<circle cx="6" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="18" cy="12" r="1.3" fill="currentColor"/>',
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1"/><path d="M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1-1"/>',
    lock: '<rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/>',
    copy: '<rect x="8.500" y="8.500" width="12" height="12" rx="2.500"/><path d="M15.500 8.500v-3a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3"/>',
    up: '<path d="M12 16V4.500M7 9l5-5 5 5M4.500 15.500v3a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-3"/>',
    star: '<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1.100 5.900L12 16.900l-5.300 2.800 1.100-5.900-4.300-4.100 5.900-.8z"/>',
    play: '<path d="M8 5.500v13l11-6.500z" fill="currentColor"/>', film: '<rect x="3" y="6" width="12.500" height="12" rx="3"/><path d="M15.500 10.500l5.500-3v9l-5.500-3z"/>',
    warn: '<path d="M12 4l9 16H3z"/><path d="M12 10v4.500M12 17v.2"/>', cam: '<path d="M4 8h3.500L9 5.500h6L16.500 8H20a1.500 1.500 0 0 1 1.500 1.500v8A1.500 1.500 0 0 1 20 19H4a1.500 1.500 0 0 1-1.500-1.500v-8A1.500 1.500 0 0 1 4 8z"/><circle cx="12" cy="13" r="3.500"/>',
  };
  document.write(`<svg width="0" height="0" style="position:absolute">${Object.entries(s).map(([k, d]) => `<symbol id="e-${k}" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</g></symbol>`).join('')}</svg>`);
  window.ei = (n, cls = '') => `<svg class="icon ${cls}"><use href="#e-${n}"/></svg>`;
})();
const M = { Jonas: { acc: 'clay', role: 'Elternteil · Admin' }, Paul: { acc: 'sage', role: 'Kind' } };
const av = n => `<span class="avatar" data-acc="${M[n].acc}" style="--c:var(--av)" aria-hidden="true">${n[0]}</span>`;
const KID = Q.get('as') === 'paul', ME = KID ? 'Paul' : 'Jonas', ST = Q.get('state') || '', PG = Q.get('seite') || 'alben', LB = ST === 'bild' || ST === 'video';
const img = n => `bilder/${n}.webp`;

/* Alben, Server sortiert nach Datum, neueste zuerst */
let A = [
  { y: 2026, t: 'Plätzchen backen', d: '5. Dezember', n: 14, c: 'plaetzchen' }, { y: 2026, t: 'Laternenumzug', d: '11. November', n: 9, c: 'laterne' }, { y: 2026, t: 'Kürbisse schnitzen', d: '24. Oktober', n: 17, c: 'kuerbis' }, { y: 2026, t: 'Sommer an der Ostsee', d: '2. August', n: 48, c: 'meer' }, { y: 2026, t: 'Idas Geburtstag', d: '16. Mai', n: 26, c: 'torte' },
  { y: 2025, t: 'Weihnachten zu Hause', d: '24. Dezember', n: 31, c: 'baum' }, { y: 2025, t: 'Der erste Schnee', d: '8. Dezember', n: 12, c: 'schnee', x: 'Schlitten raus, Handschuhe nass, danach Kakao für alle.' }, { y: 2025, t: 'Herbst im Wald', d: '19. Oktober', n: 0, c: '' }, { y: 2025, t: 'Zelten am See', d: '19. Juli', n: 22, c: 'zelt' }, { y: 2025, t: 'Woche in den Bergen', d: '14. Juni', n: 37, c: 'berge' },
];
if (ST === 'empty') A = [];
const SUM = A.reduce((a, b) => a + b.n, 0), BACK = A.find(a => a.c === 'schnee'), NEW = A[0];
const cnt = n => n === 0 ? 'noch leer' : n === 1 ? '1 Erinnerung' : `${n} Erinnerungen`;
const D = `<svg class="doodle" viewBox="0 0 200 24" style="left:-4px;right:-6px;bottom:-12px;width:104%;height:16px;stroke:#c98b6b;stroke-width:3.2"><path d="M4 14c22-8 40-8 58-2s38 7 58 0 40-9 76-2"/></svg>`;
const H1 = `Wisst ihr <em>noch?${D}</em>`;
const ROT = [-2.2, 1.6, -1.1, 2.1, -1.7, 1.3];
const printHTML = (a, i) => `<a class="abz ${a.c ? '' : 'leer'}" style="--r:${ROT[i % 6]}deg;--i:${i}" aria-label="${a.t}, ${a.d} ${a.y}, ${cnt(a.n)}"><span class="stap">${a.n > 1 ? '<i></i><i></i>' : ''}<span class="blatt"><span class="bld">${a.c ? `<img src="${img(a.c)}" alt="">` : `<span class="ohne">${ic('photo')}</span>`}</span><b>${a.t}</b></span></span><span class="abt">${a.d}<em>${a.n ? ic('photo') + a.n : 'noch leer'}</em></span></a>`;
const yearHTML = (y, k = 5) => `<section class="jahr"><div class="jh"><h2>${y}</h2><span>${A.filter(a => a.y === y).length} Alben</span><i></i></div><div class="reihe">${A.filter(a => a.y === y).slice(0, k).map(printHTML).join('')}</div></section>`;
const heroHTML = () => `<a class="rueck"><img class="hg" src="${img(BACK.c)}" alt=""><span class="foto"><img src="${img(BACK.c)}" alt=""></span><span class="rtx"><small>Vor einem Jahr<span class="pkt"> · </span><span class="nw">8. Dezember 2025</span></small><b>${BACK.t}</b><p>${BACK.x}</p></span><span class="rg2">${BACK.n} Erinnerungen ${ic('right')}</span></a>`;
const jahrSeg = () => `<div class="seg js"><span class="on">Alle</span><span>2026</span><span>2025</span><span>2024</span></div>`;
const addTxt = 'Fotos hinzufügen';
const emptyA = () => `<div class="mt"><div class="lst0"><span style="--r:-7deg"></span><span style="--r:6deg"></span><span style="--r:-1deg">${ic('photo')}</span></div><h2>Hier beginnt euer Album</h2><p>${KID ? 'Sobald deine Eltern ein Album anlegen, kannst du Fotos dazulegen.' : 'Legt ein Album an, zum Beispiel für einen Urlaub oder Geburtstag. Danach kann jeder Fotos dazulegen.'}</p>${KID ? '' : `<span class="btn primary">${ic('plus')}Erstes Album anlegen</span>`}</div>`;

/* Freigaben */
const linkRow = (o) => `<div class="lrow ${o.off ? 'off' : ''}"><span class="li">${ei(o.pin ? 'lock' : 'link')}</span><div><b>${o.t}</b><small>${o.s}</small></div>${o.off ? '' : o.ask ? `<span class="btn sm2">Behalten</span><span class="btn sm2 red">Beenden</span>` : `${o.cp ? `<span class="btn icon-btn" aria-label="Link kopieren">${ei('copy')}</span>` : ''}${o.ed ? `<span class="btn icon-btn" aria-label="Freigabe ändern">${ei('edit')}</span>` : ''}<span class="btn icon-btn" aria-label="Freigabe beenden">${ei('x')}</span>`}</div>`;
const shareCard = () => `<section class="glass card teil"><div class="card-h"><span class="ic">${ei('link')}</span><h3>Für Oma, Opa und Freunde</h3></div>${linkRow({ t: 'Alle Alben', s: 'mit PIN · unbegrenzt', pin: 1, cp: 1 })}${linkRow({ t: '3 ausgewählte Alben', s: 'bis 8. Januar', cp: 1 })}<span class="btn bl">${ei('link')}Familienlink erstellen</span></section>`;

/* Album-Seite */
const T = { t: 'Sommer an der Ostsee', d: '2. August 2026', x: 'Zwei Wochen Wind, Sand in allen Schuhen und jeden Tag Eis.', n: 48, v: 3 };
const ORD = ['burg', 'leuchtturm', 'meer', 'eis', 'boot', 'strandkorb', 'feuer', 'drachen', 'welle', 'weg', 'moewen'];
const ORD2 = ['leuchtturm', 'feuer', 'moewen', 'strandkorb', 'welle', 'burg', 'weg', 'boot', 'meer', 'drachen', 'eis'];
const POS = ['50% 50%', '30% 50%', '75% 50%', '50% 50%'];
const TL = Array.from({ length: 48 }, (_, i) => { const c = i < 11 ? ORD[(i * 5) % 11] : ORD2[(i - 11) % 11]; return { c, i, v: [3, 17, 31].includes(i), z: i < 11 ? 1 : [1.35, 1.6, 1.2, 1.8][i % 4], f: i >= 11 && i % 2, p: POS[i % 4], cover: c === 'meer' && i < 11 }; });
const MED = ST === 'leer' ? [] : TL.filter(t => ST !== 'weg' || t.i !== 2);
const tile = (t, o = {}) => `<div class="kach ${o.hover === t.i ? 'hov' : ''}" role="button" aria-label="${t.v ? 'Video' : 'Foto'} öffnen"><img src="${img(t.c)}" alt="" style="object-position:${t.p};transform:scale(${t.f ? -t.z : t.z},${t.z})">${t.cover ? `<span class="tb">${ei('star')}Titelbild</span>` : ''}${t.v ? `<span class="pl">${ei('play')}</span>` : ''}${o.hover === t.i && !KID ? `<span class="ka"><span aria-label="Als Titelbild">${ei('star')}</span><span aria-label="Löschen">${ei('trash')}</span></span>` : ''}</div>`;
const upTiles = () => [['feuer', 100], ['boot', 64], ['drachen', 0]].map(([c, p]) => `<div class="kach lad"><img src="${img(c)}" alt=""><span class="lr" style="--p:${p}">${p === 100 ? ei('ok') : ''}</span></div>`).join('');
const gridHTML = (k, o = {}) => `<div class="raster">${ST === 'laden' ? upTiles() : ''}${MED.slice(0, k).map(t => tile(t, o)).join('')}</div>`;
const segHTML = () => `<div class="seg ms"><span class="on">Alle <i>${MED.length}</i></span><span>Fotos <i>${MED.length - T.v}</i></span><span>Videos <i>${T.v}</i></span></div>`;
const emptyM = () => `<div class="mt"><div class="lst0"><span style="--r:-7deg"></span><span style="--r:6deg"></span><span style="--r:-1deg">${ei('cam')}</span></div><h2>Noch keine Fotos</h2><p>Legt die ersten Fotos oder Videos in dieses Album. Das können alle in der Familie.</p><span class="btn primary">${ei('up')}${addTxt}</span></div>`;
const upBox = () => `<div class="upb" role="status"><div class="uh"><b>1 von 4 hochgeladen</b><small>Bitte die Seite offen lassen</small><span class="cp-x">${ei('x')}</span></div><div class="bar"><i style="width:38%"></i></div>${[['IMG_2041.jpg', 'fertig', 'ok'], ['IMG_2042.jpg', 'lädt …', 'up'], ['IMG_2043.jpg', 'wartet', 'up'], ['strandtag.mp4', 'Video ist größer als 256 MB', 'warn']].map(([n, s, i]) => `<div class="ur ${i}">${ei(i)}<b>${n}</b><small>${s}</small></div>`).join('')}</div>`;

/* Formulare */
const head = (e, t) => `<div class="ed-hd"><div><div class="eyebrow">${e}</div><h3>${t}</h3></div><span class="cp-x" aria-label="Schließen">${ei('x')}</span></div>`;
const field = (l, v, c = '', f = 0) => `<label class="fl"><span>${l}</span><span class="in ${f ? 'focus' : ''}">${v}${c ? `<small>${c}</small>` : ''}</span></label>`;
const foot = a => `<div class="cp-ft"><span class="spacer" style="flex:1"></span><span class="btn">Abbrechen</span><span class="btn primary">${a}</span></div>`;
const pcs = (l, on) => `<div class="pk">${l.map(x => `<span class="pc t ${x === on ? 'on' : ''}">${x}</span>`).join('')}</div>`;
const dauer = on => `<div class="cp-l">Wie lange gültig?</div>${pcs(['1 Tag', '7 Tage', '30 Tage', 'Unbegrenzt'], on)}`;
const pin = (v = '') => `<label class="fl"><span>PIN <em>optional, 4 bis 8 Ziffern</em></span><span class="in">${v || '<span class="ph">Ohne PIN</span>'}</span></label>`;
const F = {
  form: () => head('Neues Album', 'Was habt ihr erlebt?') + field('Titel', 'Nikolaus bei Oma', '16/80', 1) + `<label class="fl"><span>Wann war das?</span><span class="in dat">${ic('cal')}6. Dezember 2026</span></label>` + `<label class="fl"><span>Ein Satz dazu <em>optional</em></span><span class="in ta2"><span class="ph">Zum Beispiel Ort oder Anlass</span><small>0/500</small></span></label>` + foot('Album anlegen'),
  alle: sh => head('Familienlink', 'Alben teilen') + `<div class="cp-l">Was darf man sehen?</div><div class="seg wahl"><span>Alle, auch neue</span><span class="on">Ausgewählte</span></div><div class="aw">${A.filter(a => a.c).slice(0, sh ? 6 : 8).map((a, i) => `<span class="${[0, 3, 4].includes(i) ? 'on' : ''}"><img src="${img(a.c)}" alt=""><b>${a.t}</b><i>${ei('ok')}</i></span>`).join('')}</div>${dauer('30 Tage')}${sh ? '' : pin('2 4 8 6')}<div class="cp-ft"><span class="hk">${ei('lock')}Nur ansehen, nichts ändern</span><span class="spacer" style="flex:1"></span><span class="btn primary">${ei('link')}Link für 3 Alben erstellen</span></div>`,
  teilen: () => head(T.t, 'Album teilen') + `<div class="neu"><span class="nk">${ei('ok')}</span><div><b>Link ist fertig</b><small>Jetzt kopieren. Danach zeigen wir ihn nicht mehr an.</small></div><span class="lk2">example.org/share/8Kq2…vT4</span><span class="btn primary">${ei('copy')}Kopieren</span></div><span class="btn weit">${ic('plus')}Weiteren Link erstellen</span><div class="cp-l">Aktive Links</div>${linkRow({ t: 'Bis 16. Dezember', s: 'gerade erstellt · ohne PIN' })}${linkRow({ t: 'Link beenden?', s: 'Gilt dann sofort nicht mehr.', pin: 1, ask: 1 })}${linkRow({ t: 'Abgelaufen', s: 'am 9. September', off: 1 })}`,
  loeschen: () => `<div class="del"><div class="dst"><img src="${img('meer')}" alt=""><img src="${img('burg')}" alt=""></div><h3>Album wirklich löschen?</h3><p><b>${T.t}</b> und alle <b>48 Erinnerungen</b> darin werden gelöscht. Das lässt sich nicht rückgängig machen.</p><div class="cp-ft"><span class="btn">Behalten</span><span class="btn rot">${ei('trash')}Album löschen</span></div></div>`,
  menu: () => `<div class="mhd"><img src="${img('meer')}" alt=""><div><b>${T.t}</b><small>${T.d} · 48 Erinnerungen</small></div></div>${[['edit', 'Titel, Datum und Text ändern'], ['link', 'Album teilen'], ['trash', 'Album löschen']].map(([i, t]) => `<div class="mz ${i}">${ei(i)}${t}</div>`).join('')}`,
};
const boxHTML = () => ({ vid: ST === 'video', c: ST === 'video' ? 'welle' : 'meer' });
const lbHTML = m => { const b = boxHTML(), i = b.vid ? 4 : 3; return `<div class="lb" role="dialog" aria-modal="true" aria-label="Foto ansehen"><div class="lbh"><div><b>${T.t}</b><small>${i} von 48 · IMG_20${b.vid ? '57.mp4' : '31.jpg'}</small></div><span style="flex:1"></span>${KID ? '' : `${b.vid ? '' : `<span class="lbb on" aria-label="Titelbild">${ei('star')}${m ? '' : 'Titelbild'}</span>`}<span class="lbb" aria-label="Löschen">${ei('trash')}</span>`}<span class="lbb" aria-label="Schließen">${ei('x')}</span></div><div class="lbm"><img src="${img(b.c)}" alt="">${b.vid ? `<span class="pl">${ei('play')}</span><span class="vb">${ei('play')}<i></i>0:34</span>` : ''}${m ? '' : `<span class="pf l">${ic('left')}</span><span class="pf r">${ic('right')}</span>`}</div><div class="fs">${TL.slice(0, m ? 9 : 17).map((t, k) => `<span class="${k === i - 1 ? 'on' : ''}"><img src="${img(k === i - 1 ? b.c : t.c === 'meer' ? 'weg' : t.c)}" alt="">${t.v ? ei('play') : ''}</span>`).join('')}</div></div>`; };
const toastHTML = `<div class="toast" role="status"><span class="t" style="--s:'4'"></span><span class="tx"><b>Foto gelöscht</b></span><span class="undo">${ei('undo')}Rückgängig</span></div>`;
