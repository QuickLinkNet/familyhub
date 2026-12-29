import type { GroundMap } from './ground.ts';
import type { Hole } from './hole.ts';
import { fbm, noise, rng } from './noise.ts';

export type Kind = 'green' | 'teal' | 'pink' | 'gold' | 'palm' | 'palm2' | 'bush' | 'bushPink' | 'rock';
export interface Item { x: number; z: number; s: number; turn: number; tint: number; sink?: number }
export type Forest = Record<Kind, Item[]>;
/** Ein Stamm, an dem Kamera und Figuren nicht vorbeisehen: Platz und Dicke. */
export type Trunk = [x: number, z: number, radius: number];

/** Alle Pflanzen der Bahn. Gleicher Same, also stehen sie auf jedem Gerät an derselben Stelle. */
export function growForest({ landAt, fairwayAt, greenAt, bunkerAt, teeAt, decor: { forest: plan } }: Hole): Forest {
  const r = rng(plan.seed), kinds: Forest = { green: [], teal: [], pink: [], gold: [], palm: [], palm2: [], bush: [], bushPink: [], rock: [] };
  const taken: [number, number, number][] = [];
  const fits = (x: number, z: number, d: number) => taken.every(([a, b, e]) => Math.hypot(a - x, b - z) > d + e);
  const add = (kind: Kind, x: number, z: number, s: number, d: number) => {
    if (!fits(x, z, d)) return;
    taken.push([x, z, d]);
    kinds[kind].push({ x, z, s, turn: r() * 6.28, tint: r() });
  };
  for (let i = 0; i < 9000; i++) {
    const x = (r() - 0.5) * plan.wide, z = plan.from - r() * (plan.from - plan.to);
    const land = landAt(x, z), clear = -Math.max(fairwayAt(x, z), greenAt(x, z) - 1.5, bunkerAt(x, z) - 1, teeAt(x, z) - 5);
    if (clear < 3.5 || plan.open(x, z)) continue;
    if (land > 2.6 && land < 8) { if (r() < plan.palms) add(r() < 0.5 ? 'palm' : 'palm2', x, z, 0.95 + r() * 0.55, 2.4); }
    else if (land > 10) {
      const wood = fbm(x * 0.03 + 3, z * 0.03 + 8, 2);
      if (clear > 5 && wood > 0.4) {
        const pick = noise(x * 0.05 + 40, z * 0.05);
        add(pick > plan.pink ? 'pink' : pick < plan.gold ? 'gold' : r() < 0.5 ? 'green' : 'teal', x, z, 1.05 + r() * 0.75, 2.5);
      } else if (r() < 0.35) add(r() < 0.5 ? 'bush' : 'bushPink', x, z, 0.8 + r() * 0.8, 1.2);
    } else if (land > -1.5 && land < 2 && r() < 0.06) add('rock', x, z, 0.5 + r() * 1.5, 1.4);
  }
  for (const [k, x, z, s] of plan.hand) kinds[k].push({ x, z, s, turn: r() * 6.28, tint: r() });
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
