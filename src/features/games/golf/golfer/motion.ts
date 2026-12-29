import * as THREE from 'three';
import { FIGURE_SCALE, figureGeometry } from './figure';
import type { Pose } from './figure';
import type { Look } from './looks';
import { soft } from '../world/soft';

export interface Key { at: number; pose: Pose }
const SHAFT = 0.66;

/** Weiche Kurve durch vier Werte (Catmull-Rom). */
const curve = (a: number, b: number, c: number, d: number, t: number) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);

export function poseAt(keys: Key[], u: number): Pose {
  let i = 0;
  while (i < keys.length - 2 && u > keys[i + 1].at) i++;
  const k = [keys[Math.max(0, i - 1)], keys[i], keys[i + 1], keys[Math.min(keys.length - 1, i + 2)]].map((e) => e.pose);
  const t = Math.min(1, Math.max(0, (u - keys[i].at) / (keys[i + 1].at - keys[i].at)));
  const n = (get: (p: Pose) => number) => curve(get(k[0]), get(k[1]), get(k[2]), get(k[3]), t);
  const v = (get: (p: Pose) => THREE.Vector3) => new THREE.Vector3(n((p) => get(p).x), n((p) => get(p).y), n((p) => get(p).z));
  let club: Pose['club'];
  if (k.every((p) => p.club)) {
    const from = v((p) => p.club!.from), to = v((p) => p.club!.to);
    club = { from, to: to.sub(from).setLength(SHAFT).add(from) };
  }
  return {
    mood: keys[0].pose.mood, lean: n((p) => p.lean), twist: n((p) => p.twist), bend: n((p) => p.bend), handL: v((p) => p.handL), handR: v((p) => p.handR), footL: v((p) => p.footL), footR: v((p) => p.footR),
    head: { yaw: n((p) => p.head.yaw), pitch: n((p) => p.head.pitch), tilt: n((p) => p.head.tilt) }, club,
  };
}

/** Viele Haltungen derselben Form in einem Stück: die Grafikkarte blendet nur noch, kein Neubau pro Bild. */
export function morphed(shapes: THREE.BufferGeometry[]): THREE.Mesh {
  const [g] = shapes;
  g.morphAttributes.position = shapes.map((s) => s.attributes.position.clone() as THREE.BufferAttribute);
  g.morphAttributes.normal = shapes.map((s) => s.attributes.normal.clone() as THREE.BufferAttribute);
  shapes.slice(1).forEach((s) => s.dispose());
  const mesh = new THREE.Mesh(g, soft({ vertexColors: true, rim: 0.42, roughness: 0.72 }));
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  return mesh;
}

/** Bewegte Figur: läuft durch ihre Haltungen von 0 bis 1. */
export class MovingFigure {
  readonly mesh: THREE.Mesh;
  private frames: number;
  constructor(look: Look, keys: Key[], frames: number) {
    this.frames = frames;
    this.mesh = morphed(Array.from({ length: frames }, (_, i) => figureGeometry(look, poseAt(keys, i / (frames - 1)))));
    this.mesh.scale.setScalar(FIGURE_SCALE * look.size);
    this.set(0);
  }
  set(u: number): void {
    const k = Math.min(1, Math.max(0, u)) * (this.frames - 1), i = Math.min(this.frames - 2, Math.floor(k)), w = this.mesh.morphTargetInfluences!;
    w.fill(0);
    w[i] = 1 - (k - i); w[i + 1] = k - i;
  }
}
