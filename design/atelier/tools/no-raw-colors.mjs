// Findet harte Farbwerte (#hex, rgb(), hsl()) in Komponenten. Erlaubt nur in src/theme/** und *.css unter src/styles.
// Aufruf: node tools/no-raw-colors.mjs src/components src/features
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const roots = process.argv.slice(2);
if (!roots.length) { console.error('Pfade angeben, z. B. src/components src/features'); process.exit(2); }
const pattern = /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/g;
const allow = [/[\/]theme[\/]/, /[\/]fixtures[\/]/, /\.test\.tsx?$/];
const MAX_LINES = 200;
let hits = 0, tooLong = 0;

const walk = dir => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (!/\.(tsx?|jsx?)$/.test(name) || allow.some(a => a.test(p))) continue;
    const lines = readFileSync(p, 'utf8').split('\n');
    if (lines.length > MAX_LINES) { tooLong++; console.log(`ZU LANG ${lines.length} Zeilen: ${p}`); }
    lines.forEach((line, i) => {
      const m = line.match(pattern);
      if (m) { hits++; console.log(`FARBE ${p}:${i + 1}  ${m.join(', ')}`); }
    });
  }
};
roots.forEach(walk);
console.log(`\n${hits} harte Farbwerte, ${tooLong} Dateien über ${MAX_LINES} Zeilen.`);
process.exit(hits || tooLong ? 1 : 0);
