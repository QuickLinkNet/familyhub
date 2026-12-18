// Familienregeln + Bilder in Aufgaben – Bausteine für kartenkasten*.html (nur Referenz, nicht 1:1 Code). Braucht kartenkasten.js.
// Regeln sind KEINE Aufgaben: kein Abhaken, keine Minuspunkte, kein „Regel gebrochen“. Nur Lob (+1 Bonus-Stern).

/* ---------- Bilder in Aufgabenzeilen und Routinen-Pillen ---------- */
// Nimmt die fertigen Bausteine aus aufgaben.js und setzt das Bild davor (icon-Feld der Aufgabe bzw. des Schritts)
const withPics = html => html
  .replace(/<div class="ta-tx"><b>([^<]+)<\/b>/g, (m, t) => PICS[t] ? `<span class="tpic" aria-hidden="true">${PICS[t]}</span>${m}` : m)
  .replace(/<\/span><span>([^<]+)<\/span><\/div>/g, (m, t) => PICS[t] ? `</span><span class="spic" aria-hidden="true">${PICS[t]}</span><span>${t}</span></div>` : m);

/* ---------- Regeln ---------- */
const forKid = k => RULES.filter(r => !r.who || r.who === k);
const wkSum = r => Object.values(r.wk).reduce((a, b) => a + b, 0);
// Regel-Karte für Eltern (antippen = loben). o: { hot }
const ruleTile = (r, o = {}) => `<div class="rk ${o.hot ? 'hot' : ''}" data-acc="navy" role="button" aria-label="${r.t} – loben">
  <span class="kk-pic" aria-hidden="true">${r.i}</span><b>${r.t}</b>
  <small>${r.who ? `${av(r.who)}nur ${r.who}` : `${o.hot ? `<em class="plus">+1 ${WHO}</em>` : `${wkSum(r)}× gelobt`}`}</small></div>`;
function rulesParentHTML(o = {}) {
  const list = RULES.map(r => ruleTile(r, { hot: o.hot && r.t === 'Bitte und Danke sagen' })).join('');
  const recent = (o.hot ? [[WHO, 'Bitte und Danke sagen', 'gerade eben']] : []).concat(PRAISED).slice(0, o.n || 2);
  return `<div class="glass card rules"><div class="card-h"><span class="ic">💛</span><h3>Unsere Regeln</h3><span class="spacer"></span><span class="link">Bearbeiten${ic('right')}</span></div>
    <p class="rh">Hat es gut geklappt? Regel antippen und loben.</p><div class="rks">${list}<button class="rk add" type="button">${ic('plus')}<b>Regel aus dem Kartenkasten</b></button></div>
    <div class="cp-l">Zuletzt gelobt</div><div class="rec2">${recent.map(([p, t, w]) => `<div>${av(p)}<p class="rx"><b>${t}</b><small>${p} · ${w}</small></p><em>+1${STAR}</em></div>`).join('')}</div></div>`;
}
// Dialog nach Antippen einer Regel (?state=regeln)
function praiseHTML(o = {}) {
  const r = RULES[0];
  return `<div class="prz"><span class="cp-x" aria-label="Schließen">${ei('x')}</span>
    <div class="przc" data-acc="navy"><span class="kk-pic" aria-hidden="true">${r.i}</span></div><div class="eyebrow">Regel · gilt für alle Kinder</div><h3>${r.t}</h3>
    <div class="cp-l">Wer hat es gut gemacht?</div>
    <div class="pk ctr">${KIDS.map(k => `<span class="pc ${k === WHO ? 'on' : ''}" role="checkbox" aria-checked="${k === WHO}">${av(k)}${k}<small>${r.wk[k]}× diese Woche</small></span>`).join('')}</div>
    ${o.short ? '' : `<label class="fl"><span>Was war gut? <em>optional, sieht nur ${WHO}</em></span><span class="in"><span>Hat sich beim Essen von selbst bedankt</span><small>39/120</small></span></label>`}
    <div class="przn">${ei('ok')}Steht im Sternenbuch als „Regel: ${r.t}“. Es gibt hier nur Lob, nie Abzug.</div>
    <div class="cp-ft"><span class="btn">Abbrechen</span><span class="spacer"></span><span class="btn primary gold">${STAR}Gut gemacht! +1 Stern</span></div></div>`;
}
// Kind-Sicht: „Unsere Regeln“ (?as=paul) – eigene Lob-Zahl der Woche, nichts Negatives, keine Geschwister
function rulesKidHTML(o = {}) {
  const rs = forKid(WHO), tot = rs.reduce((a, r) => a + (r.wk[WHO] || 0), 0);
  const stars = n => n ? `<span class="rstars" aria-label="${n}× gelobt">${STAR.repeat(Math.min(n, 4))}</span><em>${n}×</em>` : `<em class="z">kommt noch</em>`;
  return `<div class="glass card rules kid"><div class="card-h"><span class="ic">💛</span><h3>Unsere Regeln</h3><span class="spacer"></span><span class="sub">Das ist uns wichtig</span></div>
    <div class="krs">${rs.map(r => `<div class="kr" data-acc="navy"><span class="kk-pic" aria-hidden="true">${r.i}</span><b>${r.t}</b>${stars(r.wk[WHO] || 0)}</div>`).join('')}</div>
    <div class="kfoot"><span aria-hidden="true">🌟</span><div><b>Diese Woche ${tot}× gelobt</b><small>Das sind ${tot} Sterne in deinem Glas. Super, ${WHO}!</small></div></div></div>`;
}
const lobToast = () => kkToast(`Gut gemacht, ${WHO}! +1 Stern`, 'Regel: Bitte und Danke sagen · steht im Sternenbuch', 6);

/* ---------- Aufgaben-Seite mit Bildern (Desktop) ---------- */
function aufgabenMain() {
  const kid = KID, me = kid ? 'Paul' : 'Jonas';
  const acts = kid ? `<span class="mystars2">${STAR}<b class="num">${ST === 'lob' ? 43 : 42}</b>Sterne</span>`
    : `<span class="btn kbtn">🗃️ Aus dem Kartenkasten</span><span class="btn primary">${ic('plus')}Aufgabe</span><span class="btn">${ic('plus')}Routine</span>`;
  const rts = withPics(RUNS.filter(r => r.p === 'AFTERNOON').map(r => runHTML(r, { kid, me })).join(''));
  const list = TASKS.filter(t => !t.wait);
  const tas = withPics(list.map(t => taskHTML(t, { kid, me, canManage: !kid })).join(''));
  if (kid) STARS.forEach(s => { if (s.who === 'Paul') s.pts = 42; });
  if (ST === 'lob') STARS[0].pts = 43;
  const right = kid ? `<div class="glass card">${starsHTML({ me, only: 'Paul' })}</div>${rulesKidHTML()}`
    : `<div class="glass card">${starsHTML({})}</div>${rulesParentHTML({ hot: ST === 'lob', n: 2 })}`;
  return `<header class="top"><div><div class="eyebrow">Aufgaben · Mittwoch, 9. Dezember · ${kid ? 5 : 6} Aufgaben offen</div>
      <h1 class="display">Was ist <em>heute dran?<svg class="doodle" viewBox="0 0 200 24" style="left:-4px;right:-6px;bottom:-12px;width:108%;height:18px;stroke:#c98b6b;stroke-width:3.2"><path d="M4 14c22-8 40-8 58-2s38 7 58 0 40-9 76-2"/></svg></em></h1></div><div class="acts">${acts}</div></header>
    <div class="whos" role="radiogroup" aria-label="Zuständigkeit">${whoHTML('all', { me })}</div>
    <section class="body"><div class="glass board"><div class="pers" role="tablist" aria-label="Tageszeit">${perHTML('MORNING') + perHTML('AFTERNOON', { sel: true }) + perHTML('EVENING')}</div>
      <div class="rts">${rts}</div><div class="sec-h">Aufgaben heute<em>${list.length}</em><span class="r">Bild vorne, Text trägt die Bedeutung</span></div><div class="tas" role="list">${tas}</div></div>
      <div class="right">${right}</div></section>`;
}
