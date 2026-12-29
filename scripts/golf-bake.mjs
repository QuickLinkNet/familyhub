import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';

/**
 * Rechnet jede Golfbahn einmal aus und legt sie als kleine Datei ab: `npm run golf:bake`.
 * So lädt sie sofort, und jedes Gerät spielt auf genau demselben Boden.
 */
const GOLF = join(dirname(fileURLToPath(import.meta.url)), '../src/features/games/golf');
const COMMON = ['model/hole.ts', 'model/noise.ts'];
const out = (id) => join(GOLF, `world/baked/${id}.bin`);
/** Muss zu `model/ground.ts` passen. */
const N = 640, STEP = 512, LIMIT = 63;

/** Fingerabdruck der Quellen. Ein Test vergleicht ihn, damit niemand das Backen vergisst. */
export const stampOf = (id) => createHash('sha1').update([...[...COMMON, `model/holes/${id}.ts`].map((f) => join(GOLF, f)), fileURLToPath(import.meta.url)].map((f) => readFileSync(f, 'utf8').replaceAll('\r', '')).join('\n')).digest('hex');
export const bakedStamp = (id) => readFileSync(`${out(id)}.stamp`, 'utf8');
export const bakedBytes = (id) => readFileSync(out(id));

function bake(c) {
  const layers = [c.heightAt, c.fairwayAt, c.greenAt, c.bunkerAt, c.teeAt, c.landAt], all = new Int16Array(N * N * layers.length);
  layers.forEach((at, l) => {
    const v = new Int16Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = c.area.cx + ((i + 0.5) / N - 0.5) * c.area.size, z = c.area.cz + ((j + 0.5) / N - 0.5) * c.area.size;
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
  mkdirSync(dirname(out(c.id)), { recursive: true });
  writeFileSync(out(c.id), gzipSync(bytes, { level: 9 }));
  writeFileSync(`${out(c.id)}.stamp`, stampOf(c.id));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { HOLES } = await import(pathToFileURL(join(GOLF, 'model/holes/index.ts')).href);
  // Mit Namen nur diese eine: npm run golf:bake -- riesenmuehle
  for (const hole of Object.values(HOLES).filter(({ id }) => !process.argv[2] || id === process.argv[2])) {
    bake(hole);
    console.log(`${hole.name}: ${(bakedBytes(hole.id).length / 1024).toFixed(0)} kB`);
  }
}
