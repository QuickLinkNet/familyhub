import { bunkerAt, fairwayAt, greenAt, landAt, PIN, teeAt } from './course.ts';
import type { GroundMap } from './ground.ts';
import { fbm, noise, rng } from './noise.ts';

export type Kind = 'green' | 'teal' | 'pink' | 'gold' | 'palm' | 'palm2' | 'bush' | 'bushPink' | 'rock';
export interface Item { x: number; z: number; s: number; turn: number; tint: number; sink?: number }
export type Forest = Record<Kind, Item[]>;
/** Ein Stamm, an dem Kamera und Figuren nicht vorbeisehen: Platz und Dicke. */
export type Trunk = [x: number, z: number, radius: number];

/** Freie Sicht vom Abschlag auf Lagune, Fairway und Fahne. */
function inView(x: number, z: number): boolean {
  const t = z / PIN.z;
  if (t < -0.12 || t > 0.93) return false;
  return x > -14 - t * 26 && x < 16 + t * 34;
}

/** Alle Pflanzen der Bahn. Gleicher Same, also stehen sie auf jedem Gerät an derselben Stelle. */
export function growForest(): Forest {
  const r = rng(4242), kinds: Forest = { green: [], teal: [], pink: [], gold: [], palm: [], palm2: [], bush: [], bushPink: [], rock: [] };
  const taken: [number, number, number][] = [];
  const fits = (x: number, z: number, d: number) => taken.every(([a, b, e]) => Math.hypot(a - x, b - z) > d + e);
  const add = (kind: Kind, x: number, z: number, s: number, d: number) => {
    if (!fits(x, z, d)) return;
    taken.push([x, z, d]);
    kinds[kind].push({ x, z, s, turn: r() * 6.28, tint: r() });
  };
  for (let i = 0; i < 9000; i++) {
    const x = (r() - 0.5) * 400, z = 40 - r() * 330;
    const land = landAt(x, z), clear = -Math.max(fairwayAt(x, z), greenAt(x, z) - 1.5, bunkerAt(x, z) - 1, teeAt(x, z) - 5);
    if (clear < 3.5 || inView(x, z)) continue;
    if (land > 2.6 && land < 8) { if (r() < 0.2) add(r() < 0.5 ? 'palm' : 'palm2', x, z, 0.95 + r() * 0.55, 2.4); }
    else if (land > 10) {
      const wood = fbm(x * 0.03 + 3, z * 0.03 + 8, 2);
      if (clear > 5 && wood > 0.4) {
        const pick = noise(x * 0.05 + 40, z * 0.05);
        add(pick > 0.68 ? 'pink' : pick < 0.2 ? 'gold' : r() < 0.5 ? 'green' : 'teal', x, z, 1.05 + r() * 0.75, 2.5);
      } else if (r() < 0.35) add(r() < 0.5 ? 'bush' : 'bushPink', x, z, 0.8 + r() * 0.8, 1.2);
    } else if (land > -1.5 && land < 2 && r() < 0.06) add('rock', x, z, 0.5 + r() * 1.5, 1.4);
  }
  // Von Hand gesetzt: Rahmen rund um den Abschlag
  const hand: [Kind, number, number, number][] = [
    ['palm', -15.5, -13, 1.25], ['palm2', -19, -6, 1.05], ['pink', 20, -10, 1.25], ['green', 25.5, -3, 1.3], ['bushPink', 14.5, -5.5, 1.0], ['bush', -12.5, -4.5, 1.05],
    ['bushPink', -13.8, -8.8, 0.9], ['bush', 17.2, -3.2, 1.2], ['palm', 49, -203, 1.3], ['palm2', 53.5, -196, 1.1], ['pink', 7, -211, 1.35], ['pink', 44, -214, 1.4], ['green', 23, -218, 1.5], ['gold', 33, -221, 1.35],
  ];
  for (const [k, x, z, s] of hand) kinds[k].push({ x, z, s, turn: r() * 6.28, tint: r() });
  return kinds;
}

/** Trägt die Baumkronen in den Boden ein, damit Bälle an ihnen hängen bleiben. */
export function rootForest(forest: Forest, ground: GroundMap): Trunk[] {
  const trunks: Trunk[] = [];
  for (const kind of ['green', 'teal', 'pink', 'gold'] as const) for (const i of forest[kind]) {
    ground.plant(i.x, i.z, 2.5 * i.s, 7.2 * i.s);
    trunks.push([i.x, i.z, 1.9 * i.s]);
  }
  for (const kind of ['palm', 'palm2'] as const) for (const i of forest[kind]) {
    ground.plant(i.x + Math.cos(i.turn) * 1.5 * i.s, i.z - Math.sin(i.turn) * 1.5 * i.s, 1.6 * i.s, 7.6 * i.s);
    trunks.push([i.x, i.z, 0.9]);
  }
  return trunks;
}
