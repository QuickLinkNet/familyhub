import type { Ground } from './course.ts';
import type { Hole } from './hole.ts';

/** Muss zu `scripts/golf-bake.mjs` passen. */
export const N = 640;
const STEP = 512, LAYERS = ['height', 'fairway', 'green', 'bunker', 'tee', 'land'] as const;
export type Layer = (typeof LAYERS)[number];

/** Die gebackene Bahn als Tabelle. Ballphysik, Kamera und Bepflanzung lesen nur sie: auf jedem Gerät derselbe Boden. */
export interface GroundMap {
  /** Loch, Fairway und alles andere, was man über die Bahn wissen muss. */
  hole: Hole;
  layers: Record<Layer, Float32Array>;
  height: (x: number, z: number) => number;
  slope: (x: number, z: number) => { x: number; z: number };
  ground: (x: number, z: number) => Ground;
  /** Abstand zum Rand einer Fläche in Metern, innen positiv. */
  edge: (layer: Exclude<Layer, 'height'>, x: number, z: number) => number;
  /** Oberkante der Baumkrone an dieser Stelle, 0 = kein Baum. */
  crown: (x: number, z: number) => number;
  /** Baumkrone eintragen, an der Bälle hängen bleiben. */
  plant: (x: number, z: number, radius: number, tall: number) => void;
  /** Alle Zellen im Umkreis, mit dem Abstand zur Mitte von 0 bis 1. */
  disc: (x: number, z: number, radius: number, each: (cell: number, d: number) => void) => void;
}

/** Gespeichert ist je Zelle nur der Unterschied zur Vorhersage aus den Nachbarn, erst alle unteren, dann alle oberen Bytes. */
function unpack(b: Uint8Array): Record<Layer, Float32Array> {
  const size = N * N, high = size * LAYERS.length;
  if (b.length !== high * 2) throw new Error('Die gebackene Bahn passt nicht zum Spiel. Bitte `npm run golf:bake` ausführen.');
  return Object.fromEntries(LAYERS.map((name, l) => {
    const out = new Float32Array(size), v = new Int16Array(size);
    for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++, k++) {
      const at = l * size + k;
      v[k] = (b[at] | (b[high + at] << 8)) + (i ? v[k - 1] : 0) + (j ? v[k - N] : 0) - (i && j ? v[k - N - 1] : 0);
      out[k] = v[k] / STEP;
    }
    return [name, out];
  })) as Record<Layer, Float32Array>;
}

export function readGround(bytes: Uint8Array, hole: Hole): GroundMap {
  const { area } = hole, grid = (v: number, center: number) => Math.min(N - 1.001, Math.max(0, ((v - center) / area.size + 0.5) * N - 0.5));
  const layers = unpack(bytes), leaves = new Float32Array(N * N);
  const read = (t: Float32Array, x: number, z: number) => {
    const u = grid(x, area.cx), v = grid(z, area.cz), i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, c = j * N + i;
    return (t[c] * (1 - fu) + t[c + 1] * fu) * (1 - fv) + (t[c + N] * (1 - fu) + t[c + N + 1] * fu) * fv;
  };
  const disc: GroundMap['disc'] = (x, z, radius, each) => {
    const cell = area.size / N, u = grid(x, area.cx), v = grid(z, area.cz), r = Math.ceil(radius / cell);
    for (let j = Math.max(0, Math.round(v) - r); j <= Math.min(N - 1, Math.round(v) + r); j++) {
      for (let i = Math.max(0, Math.round(u) - r); i <= Math.min(N - 1, Math.round(u) + r); i++) {
        const d = Math.hypot(i - u, j - v) * cell / radius;
        if (d < 1) each(j * N + i, d);
      }
    }
  };
  const height = (x: number, z: number) => read(layers.height, x, z), e = 0.7;
  return {
    hole, layers, height, disc,
    slope: (x, z) => ({ x: (height(x + e, z) - height(x - e, z)) / (2 * e), z: (height(x, z + e) - height(x, z - e)) / (2 * e) }),
    edge: (layer, x, z) => read(layers[layer], x, z),
    ground: (x, z) => {
      if (height(x, z) < 0) return 'water';
      if (read(layers.green, x, z) > 0) return 'green';
      if (read(layers.tee, x, z) > 0) return 'tee';
      if (read(layers.bunker, x, z) > 0) return 'bunker';
      if (read(layers.fairway, x, z) > 0) return 'fairway';
      return read(layers.land, x, z) < 6 ? 'beach' : 'rough';
    },
    crown: (x, z) => leaves[Math.round(grid(z, area.cz)) * N + Math.round(grid(x, area.cx))],
    plant: (x, z, radius, tall) => {
      const foot = height(x, z);
      disc(x, z, radius, (c, d) => { leaves[c] = Math.max(leaves[c], foot + tall * (0.62 + 0.38 * Math.sqrt(1 - d * d))); });
    },
  };
}
