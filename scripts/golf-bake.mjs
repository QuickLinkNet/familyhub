import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';

/**
 * Rechnet eine Golfbahn einmal aus und legt sie als kleine Datei ab: `npm run golf:bake`.
 * So lädt sie sofort, und jedes Gerät spielt auf genau demselben Boden.
 */
const GOLF = join(dirname(fileURLToPath(import.meta.url)), '../src/features/games/golf');
const SOURCES = ['model/course.ts', 'model/noise.ts'], OUT = join(GOLF, 'world/baked/muehlenbucht.bin'), STAMP = `${OUT}.stamp`;
/** Muss zu `model/ground.ts` passen. */
const N = 640, STEP = 512, LIMIT = 63;

/** Fingerabdruck der Quellen. Ein Test vergleicht ihn, damit niemand das Backen vergisst. */
export const stampOf = () => createHash('sha1').update([...SOURCES.map((f) => join(GOLF, f)), fileURLToPath(import.meta.url)].map((f) => readFileSync(f, 'utf8').replaceAll('\r', '')).join('\n')).digest('hex');
export const bakedStamp = () => readFileSync(STAMP, 'utf8');
export const bakedBytes = () => readFileSync(OUT);

async function bake() {
  const c = await import(pathToFileURL(join(GOLF, SOURCES[0])).href);
  const layers = [c.heightAt, c.fairwayAt, c.greenAt, c.bunkerAt, c.teeAt, c.landAt], all = new Int16Array(N * N * layers.length);
  layers.forEach((at, l) => {
    const v = new Int16Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = c.AREA.cx + ((i + 0.5) / N - 0.5) * c.AREA.size, z = c.AREA.cz + ((j + 0.5) / N - 0.5) * c.AREA.size;
      v[j * N + i] = Math.round(Math.max(-LIMIT, Math.min(LIMIT, at(x, z))) * STEP);
    }
    // Nur den Unterschied zur Vorhersage aus den Nachbarn speichern: das packt viel kleiner
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const k = j * N + i, left = i ? v[k - 1] : 0, up = j ? v[k - N] : 0, both = i && j ? v[k - N - 1] : 0;
      all[l * N * N + k] = v[k] - (left + up - both);
    }
  });
  // Erst alle unteren, dann alle oberen Bytes
  const bytes = new Uint8Array(all.length * 2);
  all.forEach((v, i) => { bytes[i] = v & 255; bytes[all.length + i] = (v >> 8) & 255; });
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, gzipSync(bytes, { level: 9 }));
  writeFileSync(STAMP, stampOf());
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await bake();
  console.log(`${OUT}: ${(bakedBytes().length / 1024).toFixed(0)} kB`);
}
