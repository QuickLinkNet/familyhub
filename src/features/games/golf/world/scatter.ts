import * as THREE from 'three';
import { landAt, PIN, TEE, teeAt } from '../model/course';
import { growForest, rootForest } from '../model/forest';
import type { Item, Trunk } from '../model/forest';
import { noise, rng } from '../model/noise';
import type { Fields } from './fields';
import { bush, flower, LEAVES, palm, rock, roundTree } from './plants';
import { soft } from './soft';

function instances(geo: THREE.BufferGeometry, mat: THREE.Material, items: Item[], f: Fields, shadow = true): THREE.InstancedMesh {
  const mesh = new THREE.InstancedMesh(geo, mat, items.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
  items.forEach((it, i) => {
    q.setFromAxisAngle(up, it.turn);
    m.compose(new THREE.Vector3(it.x, f.height(it.x, it.z) - (it.sink ?? 0), it.z), q, new THREE.Vector3(it.s, it.s * (0.94 + it.tint * 0.12), it.s));
    mesh.setMatrixAt(i, m);
    mesh.setColorAt(i, c.setRGB(0.9 + it.tint * 0.16, 0.92 + it.tint * 0.1, 0.9 + it.tint * 0.1));
  });
  mesh.castShadow = shadow;
  mesh.receiveShadow = true;
  return mesh;
}

/** Rund um diese Orte wird gespielt. */
const PLACES = [{ ...TEE, r: 62 }, { x: -44, z: -100, r: 48 }, { ...PIN, r: 48 }];
export interface Plants {
  group: THREE.Group; trees: Trunk[]; copy: THREE.Object3D;
  /** Volle Blattzahl nur dort, wo der Ball liegt. Dahinter genügt ein Viertel. */
  detail: (x: number, z: number) => void;
  /** Blendet aus, was zwischen Kamera und Ball steht. Der vorige Platz wächst wieder zu. */
  clearView: (camera: { x: number; z: number }, ball: { x: number; z: number }) => void;
}
export function buildPlants(f: Fields, light: boolean): Plants {
  const group = new THREE.Group();
  /** Jede Pflanze mit ihrem Platz: so kann einzelne ausblenden, wer im Bild steht. */
  const planted: { mesh: THREE.InstancedMesh; items: Item[]; wide: number }[] = [];
  const stand = (geo: THREE.BufferGeometry, mat: THREE.Material, items: Item[], wide: number) => { const mesh = instances(geo, mat, items, f); planted.push({ mesh, items, wide }); return mesh; };
  const leaf = soft({ vertexColors: true, side: THREE.DoubleSide, rim: 0.3, roughness: 0.9, sway: 0.5, leaf: true });
  const solid = soft({ vertexColors: true, rim: 0.2, roughness: 0.95 });
  const kinds = growForest(), trunks = rootForest(kinds, f);
  for (const k of ['green', 'teal', 'pink', 'gold'] as const) for (const i of kinds[k]) f.shade(i.x, i.z, 4.6 * i.s, 0.62);
  for (const k of ['palm', 'palm2'] as const) for (const i of kinds[k]) f.shade(i.x, i.z, 2.6 * i.s, 0.34);
  for (const k of ['bush', 'bushPink'] as const) for (const i of kinds[k]) f.shade(i.x, i.z, 2 * i.s, 0.55);
  f.commit();
  const reach = light ? 0.55 : 1;
  const home = (i: Item) => PLACES.reduce((best, p, k) => { const d = Math.hypot(i.x - p.x, i.z - p.z); return d < p.r * reach && d < best.d ? { k, d } : best; }, { k: -1, d: 1e9 }).k;
  const full: THREE.Object3D[][] = PLACES.map(() => []), plain: THREE.Object3D[][] = PLACES.map(() => []);
  const trees = (seed: number, kind: keyof typeof LEAVES) => {
    const rich = roundTree(seed, LEAVES[kind], light ? 0.6 : 1), low = roundTree(seed, LEAVES[kind], light ? 0.2 : 0.55);
    PLACES.forEach((_, k) => { const mine = kinds[kind].filter((i) => home(i) === k); if (mine.length) { full[k].push(stand(rich, leaf, mine, 2.7)); plain[k].push(stand(low, leaf, mine, 2.7)); } });
    return [stand(low, leaf, kinds[kind].filter((i) => home(i) < 0), 2.7)];
  };
  group.add(
    ...trees(3, 'green'), ...trees(8, 'teal'), ...trees(15, 'pink'), ...trees(21, 'gold'),
    stand(palm(5, light), leaf, kinds.palm, 1.6), stand(palm(12, light), leaf, kinds.palm2, 1.6),
    stand(bush(2, LEAVES.green), leaf, kinds.bush, 0.9), stand(bush(6, LEAVES.teal, '#ff7fb0'), leaf, kinds.bushPink, 0.9),
    instances(rock(4), solid, kinds.rock, f),
    ...full.flat(), ...plain.flat(),
  );
  const detail = (x: number, z: number) => {
    const near = PLACES.map((p) => Math.hypot(p.x - x, p.z - z) - p.r), best = near.indexOf(Math.min(...near));
    PLACES.forEach((_, k) => { for (const o of full[k]) o.visible = k === best; for (const o of plain[k]) o.visible = k !== best; });
  };
  const gone: [THREE.InstancedMesh, number, THREE.Matrix4][] = [], none = new THREE.Matrix4().makeScale(0, 0, 0);
  const clearView: Plants['clearView'] = (camera, ball) => {
    for (const [mesh, i, m] of gone) { mesh.setMatrixAt(i, m); mesh.instanceMatrix.needsUpdate = true; }
    gone.length = 0;
    const dx = ball.x - camera.x, dz = ball.z - camera.z, long = dx * dx + dz * dz || 1;
    for (const { mesh, items, wide } of planted) items.forEach(({ x, z, s }, i) => {
      const t = Math.min(1, Math.max(0, ((x - camera.x) * dx + (z - camera.z) * dz) / long));
      if (Math.hypot(camera.x + dx * t - x, camera.z + dz * t - z) > wide * s + 0.3) return;
      const m = new THREE.Matrix4();
      mesh.getMatrixAt(i, m); gone.push([mesh, i, m]);
      mesh.setMatrixAt(i, none); mesh.instanceMatrix.needsUpdate = true;
    });
  };
  detail(TEE.x, TEE.z);
  const spots = (n: number, seed: number): Item[] => {
    const q = rng(seed), out: Item[] = [];
    for (let i = 0; i < 6000 && out.length < n; i++) {
      const x = (q() - 0.5) * 52, z = 11 - q() * 34;
      if (teeAt(x, z) > -0.9 || landAt(x, z) < 9.5 || noise(x * 0.35 + seed, z * 0.35) < 0.56) continue;
      out.push({ x, z, s: 0.85 + q() * 0.6, turn: q() * 6.28, tint: q() });
    }
    return out;
  };
  group.add(instances(flower('#ffffff', '#ffc933'), solid, spots(150, 1), f, false), instances(flower('#ff86b3', '#fff0a8'), solid, spots(110, 2), f, false), instances(flower('#ffd23e', '#f08a24'), solid, spots(110, 3), f, false));
  // Fürs Spiegelbild genügen Kugelbäume ohne Blätter
  const copy = new THREE.Group();
  for (const [k, seed] of [['green', 3], ['teal', 8], ['pink', 15], ['gold', 21]] as const) copy.add(instances(roundTree(seed, LEAVES[k], 0), solid, kinds[k], f, false));
  for (const k of ['palm', 'palm2'] as const) copy.add(instances(palm(k === 'palm' ? 5 : 12, true), leaf, kinds[k], f, false));
  return { group, trees: trunks, copy, detail, clearView };
}
