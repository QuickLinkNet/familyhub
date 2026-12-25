// Heimkino – Malkasten: kleine Zeichenhelfer für die Demo-Plakate (nur Referenz, nicht 1:1 Code).
// Alle Titel und Plakate sind erfunden. In der App kommen echte Plakate automatisch von der Filmdatenbank.
// Jede Szene zeichnet auf W x H und passt darum als Plakat (200 x 300) und als Leinwand (640 x 360).
let PID = 0;
const rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const f1 = n => Math.round(n * 10) / 10;
function pen(W, H) {
  const id = `p${++PID}`, defs = [], c = { W, H, cx: W / 2, u: H / 300 };
  let n = 0;
  c.grad = (stops, a = [0, 0, 0, 1]) => { const g = `${id}g${n++}`; defs.push(`<linearGradient id="${g}" x1="${a[0]}" y1="${a[1]}" x2="${a[2]}" y2="${a[3]}">${stops.map((s, i) => { const [col, o = 1, off] = [].concat(s); return `<stop offset="${off ?? i / (stops.length - 1)}" stop-color="${col}" stop-opacity="${o}"/>`; }).join('')}</linearGradient>`); return `url(#${g})`; };
  c.glow = (col, o = 1) => { const g = `${id}g${n++}`; defs.push(`<radialGradient id="${g}"><stop offset="0" stop-color="${col}" stop-opacity="${o}"/><stop offset=".45" stop-color="${col}" stop-opacity="${o * .35}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`); return `url(#${g})`; };
  c.sky = (...s) => `<rect width="${W}" height="${H}" fill="${c.grad(s)}"/>`;
  c.box = (x, y, w, h, fill, more = '') => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${fill}" ${more}/>`;
  c.dot = (x, y, r, fill, more = '') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${fill}" ${more}/>`;
  c.path = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
  c.line = (d, col, w, more = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
  c.orb = (x, y, r, col, halo = col, o = .8) => c.dot(x, y, r * 2.8, c.glow(halo, o)) + c.dot(x, y, r, col);
  c.stars = (k, seed, max = .7, col = '#fff') => { const q = rnd(seed); let s = ''; for (let i = 0; i < k * W / 200; i++) s += `<circle cx="${f1(q() * W)}" cy="${f1(q() * H * max)}" r="${f1(.4 + q() * 1.1)}" fill="${col}" opacity="${f1(.3 + q() * .7)}"/>`; return s; };
  c.ridge = (y, amp, col, seed, st = 16) => { const q = rnd(seed); let d = `M0 ${H}L0 ${f1(y)}`; for (let x = 0; x <= W + st; x += st) d += `L${f1(x + q() * st * .6)} ${f1(y - q() * amp)}`; return c.path(d + `L${W} ${H}Z`, col); };
  c.hills = (y, amp, col, seed, st = 70) => { const q = rnd(seed); let d = `M-20 ${H}L-20 ${f1(y)}`, px = -20, py = y; for (let x = -20 + st; x <= W + st * 2; x += st) { const ny = y - q() * amp; d += `C${f1(px + st / 2)} ${f1(py)} ${f1(x - st / 2)} ${f1(ny)} ${f1(x)} ${f1(ny)}`; px = x; py = ny; } return c.path(d + `L${W + st * 2} ${H}Z`, col); };
  c.city = (y, hh, col, seed, win = '', ww = 22) => { const q = rnd(seed); let s = '', x = -6; while (x < W) { const w = ww * (.6 + q() * .8), h = hh * (.35 + q() * .65); s += c.box(x, y - h, w, H - y + h, col); if (win) for (let a = x + 3; a < x + w - 4; a += 5.5) for (let b = y - h + 5; b < y - 3; b += 8) if (q() > .62) s += c.box(a, b, 2.6, 3.6, win, `opacity="${f1(.5 + q() * .5)}"`); x += w + q() * 3; } return s; };
  c.pine = (x, y, h, col) => { let d = ''; for (let i = 0; i < 4; i++) { const t = y - h + i * h * .2, w = h * (.1 + i * .065); d += `M${f1(x)} ${f1(t)}L${f1(x + w)} ${f1(t + h * .34)}L${f1(x - w)} ${f1(t + h * .34)}Z`; } return c.path(d, col) + c.box(x - h * .02, y - h * .1, h * .04, h * .12, col); };
  c.wood = (y, h, col, seed, k = 9) => { const q = rnd(seed); let s = ''; const m = Math.round(k * W / 200); for (let i = 0; i < m; i++) s += c.pine((i + q() * .9) * W / m, y + q() * 10, h * (.65 + q() * .55), col); return s + c.box(0, y, W, H - y, col); };
  c.waves = (y, cols, seed = 3) => cols.map((col, i) => { const st = 26 + i * 7, yy = y + i * (H - y) / cols.length; let d = `M-30 ${H}L-30 ${f1(yy)}`; for (let x = -30 - (i * 11 + seed) % st; x < W + st; x += st) d += `q${f1(st / 4)} ${-5 - i} ${f1(st / 2)} 0t${f1(st / 2)} 0`; return c.path(d + `L${W + 60} ${H}Z`, col); }).join('');
  c.beam = (x, y, x2, y2, spread, col, o = .7) => { const dx = x2 - x, dy = y2 - y, l = Math.hypot(dx, dy), nx = -dy / l * spread, ny = dx / l * spread; const g = `${id}g${n++}`; defs.push(`<linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="${x}" y1="${y}" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${col}" stop-opacity="${o}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient>`); return c.path(`M${f1(x)} ${f1(y)}L${f1(x2 + nx)} ${f1(y2 + ny)}L${f1(x2 - nx)} ${f1(y2 - ny)}Z`, `url(#${g})`); };
  c.man = (x, y, h, col, hat = false) => c.dot(x, y - h * .87, h * .105, col) + c.path(`M${f1(x - h * .15)} ${f1(y - h * .38)}Q${f1(x - h * .2)} ${f1(y - h * .75)} ${f1(x)} ${f1(y - h * .76)}Q${f1(x + h * .2)} ${f1(y - h * .75)} ${f1(x + h * .15)} ${f1(y - h * .38)}L${f1(x + h * .11)} ${f1(y)}L${f1(x + h * .02)} ${f1(y)}L${f1(x)} ${f1(y - h * .36)}L${f1(x - h * .02)} ${f1(y)}L${f1(x - h * .11)} ${f1(y)}Z`, col) + (hat ? `<ellipse cx="${f1(x)}" cy="${f1(y - h * .93)}" rx="${f1(h * .22)}" ry="${f1(h * .028)}" fill="${col}"/>` + c.path(`M${f1(x - h * .11)} ${f1(y - h * .93)}Q${f1(x - h * .1)} ${f1(y - h * 1.07)} ${f1(x)} ${f1(y - h * 1.04)}Q${f1(x + h * .1)} ${f1(y - h * 1.07)} ${f1(x + h * .11)} ${f1(y - h * .93)}Z`, col) : '');
  c.out = body => ({ defs: `<defs>${defs.join('')}</defs>`, body });
  return c;
}
// Titel: Zeilen von unten nach oben setzen. t = { l: ['Zeile'], y, s, f, c, a, ls, k }
const FONTS = { serif: "'Instrument Serif',Georgia,serif", block: "'Bebas Neue','Arial Narrow',sans-serif", deco: "'Limelight',Georgia,serif", west: "'Rye',Georgia,serif", type: "'Special Elite','Courier New',monospace", fat: "'Abril Fatface',Georgia,serif", round: "'Righteous','Trebuchet MS',sans-serif", rune: "'Cinzel',Georgia,serif" };
function titleSVG(t) {
  const a = t.a || 'middle', x = t.x ?? (a === 'middle' ? 100 : 14);
  return t.l.map((l, i) => { const [txt, s = t.s] = [].concat(l); return `<text x="${x}" y="${t.y + (t.d || t.s * .95) * i}" text-anchor="${a}" font-family="${FONTS[t.f]}" font-size="${s}" fill="${t.c}" letter-spacing="${t.ls || 0}" ${t.i ? 'font-style="italic"' : ''}>${txt}</text>`; }).join('')
    + (t.k ? `<text x="${x}" y="${t.ky ?? 288}" text-anchor="${a}" font-family="'Nunito Sans',sans-serif" font-weight="800" font-size="6.6" letter-spacing="1.6" fill="${t.kc || t.c}" opacity=".85">${t.k}</text>` : '');
}
// Plakat oder Leinwand als SVG. wide = Szene ohne Titel in 16:9.
const PLAKATE = {};
function plakat(id, wide = false) {
  const p = PLAKATE[id], W = wide ? 640 : 200, H = wide ? 360 : 300, c = pen(W, H), s = c.out(p.szene(c));
  return `<svg class="pk" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s.defs}${s.body}${wide ? '' : titleSVG(p.titel)}</svg>`;
}
