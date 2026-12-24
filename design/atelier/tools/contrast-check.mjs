// Prüft die WCAG-Kontraste der Atelier-Tokens. Aufruf: node tools/contrast-check.mjs [pfad/zu/atelier.tokens.json]
// Ziel im Repo: tools/contrast-check.mjs, Tokens unter src/theme/atelier/atelier.tokens.json
import { readFileSync } from 'node:fs';

const file = process.argv[2] ?? new URL('../tokens/atelier.tokens.json', import.meta.url);
const t = JSON.parse(readFileSync(file, 'utf8'));

const lum = hex => {
  const c = hex.replace('#', '').match(/../g).map(x => parseInt(x, 16) / 255)
    .map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

const L = t.semantic.light, D = t.semantic.dark, N = t.semantic.night;
const paper = '#f4f1ea';
const checks = [
  ['light text.primary', L.text.primary, paper, 7],
  ['light text.secondary', L.text.secondary, paper, 4.5],
  ['light text.tertiary (nur Großtext/700)', L.text.tertiary, paper, 4.0],
  ['light text.hand (>=34px)', L.text.hand, paper, 4.5],
  ['light action.primary', L.action.primary, paper, 4.5],
  ['light accent.clayDark', L.accent.clayDark, paper, 4.5],
  ['light status.success', L.status.success, paper, 4.5],
  ['light status.warning', L.status.warning, paper, 4.5],
  ['light status.error', L.status.error, paper, 4.5],
  ['light status.info', L.status.info, paper, 4.5],
  ['light chip.starText', L.chip.starText, paper, 4.5],
  ['light chip.warnText', L.chip.warnText, paper, 4.5],
  ['light chip.okText', L.chip.okText, paper, 4.5],
  ['highlight text auf cardMid', '#ffffff', L.highlight.cardMid, 4.5],
  ['highlight Großtext auf cardFrom', '#ffffff', L.highlight.cardFrom, 3],
  ['urgent text auf urgent.to', L.urgent.text, L.urgent.to, 4.5],
  ['onPrimary auf primary', L.action.onPrimary, L.action.primary, 4.5],
  ['dark text.primary', D.text.primary, D.background.surfaceSolid, 7],
  ['dark text.secondary', D.text.secondary, D.background.surfaceSolid, 4.5],
  ['dark action.primary', D.action.primary, D.background.surfaceSolid, 4.5],
  ['dark text.hand', D.text.hand, D.background.surfaceSolid, 4.5],
  ['night text.primary', N.text.primary, N.background.surface, 7],
  ['night text.secondary', N.text.secondary, N.background.surface, 4.5],
  ['night text.tertiary', N.text.tertiary, N.background.surface, 4.5],
  ['night action.primary', N.action.primary, N.background.surface, 4.5],
  ['night highlight.text', N.highlight.text, N.highlight.cardMid, 4.5],
];
for (const m of [...t.member.palette, ...t.member.cardOnly]) {
  checks.push([`member ${m.id} avatar (weißes Kürzel)`, '#ffffff', m.avatar, 3]);
  checks.push([`member ${m.id} text auf Papier`, m.text, paper, 4.5]);
  checks.push([`member ${m.id} text auf eigener Fläche`, m.text, m.soft, 4.0]);
  checks.push([`member ${m.id} night auf Nacht`, m.night, N.background.surface, 4.5]);
}

let failed = 0;
for (const [name, fg, bg, min] of checks) {
  const r = ratio(fg, bg);
  const ok = r >= min;
  if (!ok) failed++;
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${r.toFixed(2).padStart(5)} >= ${min}  ${name}`);
}
console.log(failed ? `\n${failed} Kontrast-Prüfung(en) fehlgeschlagen.` : `\nAlle ${checks.length} Kontrast-Prüfungen bestanden.`);
process.exit(failed ? 1 : 0);
