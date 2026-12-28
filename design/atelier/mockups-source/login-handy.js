// Login am Handy, Methode „Haustür“: keine Auswahl, keine Karten. Finger auf die Tür, sie geht auf.
const titel = (vor, hand, unter = '') => `<header class="titel"><h1>${vor} <em>${hand}</em></h1>${unter ? `<p>${unter}</p>` : ''}</header>`;
const link = t => `<button type="button" class="link">${t}</button>`;

/** Der andere Weg: ein Satz mit zwei Lücken. Das Handy füllt beide Lücken auf einmal aus. */
const satz = (name, was, n) => `<div class="papier"></div>${blaetter()}${uhr}<button type="button" class="zurueck" aria-label="Zurück">${sym('zurueck')}</button>
  <div class="satz"><p>Ich bin <span class="luecke name">${name}</span>,</p><p>${was}</p><p class="luecke geheim">${punkte(n)}<button type="button" class="auge" aria-label="Anzeigen">${sym('auge')}</button></p></div>
  <button type="button" class="bleib" role="checkbox" aria-checked="true"><i>${sym('haken')}</i>Angemeldet bleiben</button>
  <button type="button" class="los" aria-label="Anmelden">${sym('pfeil')}</button>`;

/** Muster wie ein QR-Code, absichtlich ohne Inhalt. */
function muster() {
  const r = zufall(9), n = 21, ecke = (x, y) => (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
  let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!ecke(x, y) && r() > .52) d += `M${x} ${y}h1v1h-1z`;
  const auge = (x, y) => `<path d="M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5z" fill-rule="evenodd"/><path d="M${x + 2} ${y + 2}h3v3h-3z"/>`;
  return `<svg viewBox="0 0 21 21" shape-rendering="crispEdges"><path d="${d}"/>${auge(0, 0)}${auge(14, 0)}${auge(0, 14)}</svg>`;
}

const SCHIRME = {
  zu: ['Finger auf die Tür …', () => tuer() + uhr + titel('Willkommen', 'zuhause!') + link('Lieber mit Passwort')],
  auf: ['… und du bist drin', () => tuer({ auf: .8 }) + uhr + titel('Hallo,', 'Jonas!')],
  satz: ['Mit Passwort: nur ein Satz', () => satz('Jonas', 'mein Passwort ist', 6) + buchstaben()],
  code: ['Neues Handy: Code scannen', () => `<div class="kamera"></div>${uhr}<div class="tablet"><p>Handy verbinden</p>${muster()}<small>für Jonas, gilt nur einmal</small></div><i class="sucher"></i><p class="tipp">Einmal den Code vom Tablet<br>oder PC scannen</p>`],
  anlernen: ['Einmal Finger anlernen', () => tuer({ text: 'Einmal auflegen' }) + uhr + titel('Dein Schlüssel,', 'Jonas!') + link('Ohne Finger weiter')],
  kind: ['Kinder: derselbe Satz mit PIN', () => satz('Paul', 'meine PIN ist', 3) + ziffern()]
};
const TAFELN = { weg: ['zu', 'auf', 'satz'], neu: ['code', 'anlernen', 'kind'] };
const handy = (n, inhalt) => `<div class="handy s-${n}">${inhalt}<i class="strichunten"></i></div>`;

function tafel() {
  const nur = Q.get('nur');
  document.body.className = nur ? 'einzeln' : 'reihe3';
  return (nur ? [nur] : TAFELN[Q.get('tafel')] ?? TAFELN.weg).map(n => `<figure>${handy(n, SCHIRME[n][1]())}<figcaption>${SCHIRME[n][0]}</figcaption></figure>`).join('');
}

/** 60 Bilder: auflegen, Tür auf, hindurch, Übersicht. Gerendert in zehn Streifen zu je sechs Bildern. */
function film(streifen) {
  const weich = (t, a, b) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
  const ebene = (sicht, inhalt) => sicht > 0 ? `<div class="ebene" style="opacity:${sicht}">${inhalt}</div>` : '';
  const bild = `../reference/${document.documentElement.classList.contains('dark') ? '06-mobile-abend' : '03-mobile'}-390x844.webp`;
  document.body.className = 'streifen';
  return Array.from({ length: 6 }, (_, i) => {
    const t = streifen * 6 + i, auf = weich(t, 10, 34), hin = weich(t, 28, 50), da = weich(t, 44, 56);
    return handy('film', `${da < 1 ? tuer({ auf, hin, druck: weich(t, 1, 8) * (1 - auf) }) : ''}${ebene(1 - weich(t, 38, 46), uhr.replace('9:41', '15:42'))}
      ${ebene(1 - weich(t, 10, 16), titel('Willkommen', 'zuhause!') + link('Lieber mit Passwort'))}${ebene(weich(t, 16, 22) * (1 - weich(t, 34, 42)), titel('Hallo,', 'Jonas!'))}
      <img class="drin" src="${bild}" style="opacity:${da};transform:scale(${1.08 - da * .08})" alt="">`);
  }).join('');
}
