// Bausteine für den Login am Handy: Symbole, Tür, Tastaturen. Nur Demo-Namen.
const Q = new URLSearchParams(location.search);
if (Q.get('theme') === 'dark') document.documentElement.classList.add('dark');

const SYMBOLE = {
  zurueck: '<path d="M14.5 5.5L8 12l6.5 6.5"/>',
  pfeil: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  auge: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  haken: '<path d="M6 12.5l4 4 8.5-9"/>',
  weg: '<path d="M8.5 5.5H20A1.5 1.5 0 0 1 21.5 7v10a1.5 1.5 0 0 1-1.5 1.500H8.500L2.500 12z"/><path d="M12 9.500l5 5M17 9.500l-5 5"/>',
  schluessel: '<circle cx="7.5" cy="12" r="4"/><path d="M11.5 12H21v3.4M17.2 12v2.6"/>',
  finger: '<path d="M6.2 5.6A9 9 0 0 1 20.6 10M4 9.4a9 9 0 0 0-.8 4.8M12 6.6a5.7 5.7 0 0 1 5.7 5.7c0 1.7-.1 3.3-.5 4.900M6.300 12.300A5.700 5.700 0 0 1 9 7.500M6.300 12.300c0 1.700-.2 3-.8 4.200M12 9.600a2.700 2.700 0 0 1 2.700 2.700c0 3-.5 5.600-1.600 8.100M9.300 12.300c0 2.900-.5 5-1.600 7M12 12.300c0 3.600-.7 6.100-1.900 8.500M20.800 13.400c0 1.500-.1 2.900-.4 4.200M16.600 19.400l-.4 1.300"/>'
};
const sym = (n, k = '') => `<svg class="icon ${k}" viewBox="0 0 24 24" aria-hidden="true">${SYMBOLE[n]}</svg>`;
const zufall = saat => () => (saat = (saat * 16807) % 2147483647) / 2147483647;

const uhr = '<div class="uhr"><span>9:41</span><span class="netz"><i></i><i></i><i></i><b></b></span></div>';

/** Blätterschatten auf der Hauswand: Zweige, weichgezeichnet. */
function blaetter() {
  const r = zufall(4711);
  const zweig = (x, y, w, n, s) => {
    let d = '';
    for (let i = 0; i < n; i++) {
      const l = i * 21 * s, seite = i % 2 ? 1 : -1, a = seite * (38 + r() * 26);
      d += `<g transform="translate(${l} ${Math.sin(i / 3) * 9}) rotate(${a.toFixed(0)})"><path d="M0 0C${13 * s} ${-10 * s} ${34 * s} ${-9 * s} ${(44 + r() * 12) * s} 0C${34 * s} ${9 * s} ${13 * s} ${10 * s} 0 0z"/></g>`;
    }
    return `<g transform="translate(${x} ${y}) rotate(${w})"><path d="M-30 0C40 6 90 -4 ${n * 21 * s} 4" fill="none" stroke="currentColor" stroke-width="${3 * s}"/>${d}</g>`;
  };
  return `<svg class="blaetter" viewBox="0 0 390 844" aria-hidden="true" fill="currentColor">${zweig(420, 40, 158, 13, 1)}${zweig(430, 190, 172, 9, .9)}${zweig(-40, 470, -24, 7, .85)}${zweig(300, -30, 118, 9, .9)}</svg>`;
}

/** Die Haustür. `auf` = 0 (zu) bis 1 (offen), `hin` = 0 bis 1 (hindurchgehen), `druck` = Finger liegt auf. Ganz `nah` fallen Blätter und Lichthof weg, sie sind dann außerhalb des Bildes. */
const tuer = ({ auf = 0, hin = 0, druck = 0, text = 'Finger auflegen' } = {}, nah = hin > .6) => `<div class="szene" style="--auf:${auf};--hin:${hin};--druck:${druck}">
  <div class="wand"></div>${nah ? '' : blaetter()}<div class="boden"></div><div class="schein"></div>
  <div class="nische"></div>${nah ? '' : '<div class="hof"></div>'}<div class="innen"></div>
  <button type="button" class="tuer"><span class="fuellung"></span><span class="finger">${sym('finger')}</span><span class="wort">${text}</span></button><div class="stufe"></div></div>`;

const punkte = n => `<span class="punkte">${'<i></i>'.repeat(n)}<b></b></span>`;

/** Nachgezeichnete Android-Tastaturen, 412 px hoch samt Vorschlagsleiste wie auf dem echten Handy. */
const taste = (b, k = '') => `<span class="${k}">${b}</span>`;
const reihe = (z, k = '') => `<div class="reihe ${k}">${[...z].map(b => taste(b)).join('')}</div>`;
const buchstaben = () => `<div class="tastatur"><div class="vorschlag"><span class="chip">${sym('schluessel')}<b>Jonas</b>••••••••</span>${sym('schluessel')}</div>
  ${reihe('1234567890')}${reihe('qwertzuiop')}${reihe('asdfghjkl', 'ein')}
  <div class="reihe">${taste('⇧', 't')}${[...'yxcvbnm'].map(b => taste(b)).join('')}${taste('⌫', 't')}</div>
  <div class="reihe">${taste('?123', 'pille')}${taste(',')}${taste('', 'leertaste')}${taste('.')}${taste('→', 'pille')}</div></div>`;
const ziffern = () => `<div class="tastatur zahlen">${['123', '456', '789'].map((z, i) => `<div class="reihe">${[...z].map(b => taste(b)).join('')}${taste(['−', '␣', '⌫'][i], 'neben')}</div>`).join('')}
  <div class="reihe">${taste(',')}${taste('0')}${taste('.')}${taste('→', 'neben los')}</div></div>`;
