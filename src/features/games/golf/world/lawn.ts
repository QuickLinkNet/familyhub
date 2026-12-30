import * as THREE from 'three';
import type { Spot } from '../model/course';
import type { Fields } from './fields';
import { evenings } from './mood';
import { noise, rng, smooth } from '../model/noise';
import { C, col } from './palette';
import { wind } from './soft';

interface Blade { x: number; z: number; tall: number; wide: number }

/** Ein Feld aus Grashalmen. Neue Plätze werden nebenbei gerechnet und erst beim Umschalten sichtbar. */
class Blades {
  readonly mesh: THREE.InstancedMesh;
  private readonly next: Float32Array;
  private work: Generator<void, number> | null = null;
  private readonly f: Fields;
  private readonly count: number;
  constructor(f: Fields, count: number, mown: boolean) {
    this.f = f; this.count = count;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-0.03, 0, 0, 0.03, 0, 0, -0.022, 0.5, 0.02, 0.022, 0.5, 0.02, 0, 1, 0.09], 3));
    g.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4]);
    this.mesh = new THREE.InstancedMesh(g, material(mown), count);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
    this.next = new Float32Array(count * 16);
  }
  plan(seed: number, place: (r: () => number) => Blade | null): void { this.work = this.fill(rng(seed), place); }
  /** Rechnet weiter, bis fertig oder die Zeit um ist. */
  step(until: number): boolean {
    while (this.work) {
      const { done, value } = this.work.next();
      if (done) { this.work = null; this.ready = value as number; }
      else if (performance.now() > until) return false;
    }
    return true;
  }
  private ready = 0;
  show(): void {
    this.step(Infinity)
    ;(this.mesh.instanceMatrix.array as Float32Array).set(this.next);
    this.mesh.count = this.ready;
    this.mesh.visible = this.ready > 0;
    this.mesh.instanceMatrix.needsUpdate = true;
  }
  private *fill(r: () => number, place: (r: () => number) => Blade | null): Generator<void, number> {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3();
    let n = 0;
    for (let i = 0; i < this.count * 4 && n < this.count; i++) {
      if (i % 500 === 499) yield;
      const b = place(r);
      if (!b) continue;
      m.compose(p.set(b.x, this.f.height(b.x, b.z) - 0.01, b.z), q.setFromEuler(e.set((r() - 0.5) * 0.5, r() * 6.28, (r() - 0.5) * 0.5)), s.set(b.wide, b.tall, b.tall)).toArray(this.next, n++ * 16);
    }
    return n;
  }
}

function material(mown: boolean): THREE.Material {
  const mat = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
  mat.onBeforeCompile = (s) => {
    s.uniforms.uTime = wind.time;
    s.uniforms.uEvening = evenings;
    s.uniforms.cA = { value: col(C.roughDark).multiplyScalar(0.9) };
    s.uniforms.cB = { value: col('#a4dc55') };
    s.uniforms.cC = { value: col(C.fairwayA) };
    s.uniforms.cD = { value: col(C.fairwayB) };
    s.vertexShader = 'uniform float uTime; varying float vH; varying float vR; varying vec2 vP;\n' + s.vertexShader
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0.0, 1.0, 0.0);')
      .replace('#include <begin_vertex>', `vec3 transformed = position; vH = position.y;
        vec3 root = instanceMatrix[3].xyz; vP = root.xz; vR = fract(sin(dot(root.xz, vec2(12.98, 78.23))) * 43758.5);
        float gust = sin(uTime * 1.7 + root.x * .45 + root.z * .3) * .5 + sin(uTime * 3.1 + root.x * 1.1) * .2;
        transformed.z += (gust * .22 + (vR - .5) * .5) * position.y * position.y;`);
    // Mähstreifen wie im Boden-Shader: auf dem Abschlag längs, auf dem Fairway schräg
    s.fragmentShader = 'uniform float uEvening; uniform vec3 cA, cB, cC, cD; varying float vH; varying float vR; varying vec2 vP;\n' + s.fragmentShader
      .replace('#include <color_fragment>', (mown ? `float onTee = step(max(abs(vP.x) - 5.2, abs(vP.y - 1.4) - 5.4), 1.6);
        float stripe = mix(smoothstep(-.12, .12, sin((vP.y * .94 - vP.x * .34) * .62)), smoothstep(-.1, .1, sin(vP.x * 2.4)), onTee);
        diffuseColor.rgb = mix(cC, cD, stripe) * (.9 + vH * .17) * (.95 + vR * .1);` : 'diffuseColor.rgb = mix(cA, cB, vH * (.72 + vR * .4)) * (.9 + vR * .2);') + ' diffuseColor.rgb *= mix(vec3(1.), vec3(.92, 1.16, .84), uEvening);')
      .replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;');
  };
  mat.customProgramCacheKey = () => `blades-${mown}`;
  return mat;
}

/** Echte Halme rund um den Ball: hohes Gras im Rough, kurz gemähtes auf Abschlag und Fairway. In der Ferne übernimmt der Boden-Shader. */
export class Lawn {
  readonly group = new THREE.Group();
  private readonly tall: Blades;
  private readonly short: Blades;
  private readonly f: Fields;
  private planned = '';
  constructor(f: Fields, light: boolean) {
    this.f = f;
    this.tall = new Blades(f, light ? 14000 : 46000, false);
    this.short = new Blades(f, light ? 16000 : 64000, true);
    this.group.add(this.tall.mesh, this.short.mesh);
  }
  /** Rasen für den nächsten Standort vorbereiten. `heading` ist die Blickrichtung. Was schon vorgerechnet ist, bleibt. */
  plan(ball: Spot, heading: number): void {
    const key = [ball.x, ball.z, heading].map((v) => v.toFixed(3)).join();
    if (key === this.planned) return;
    this.planned = key;
    const { edge } = this.f, spot = { ...ball }, dx = Math.sin(heading), dz = -Math.cos(heading), seed = Math.round(Math.abs(spot.x * 7 + spot.z * 13)) + 7;
    this.tall.plan(seed, (r) => {
      const d = Math.pow(r(), 0.62) * 46, a = heading + (r() - 0.5) * 4.4, x = spot.x - dx * 3 + Math.sin(a) * d, z = spot.z - dz * 3 - Math.cos(a) * d, tee = edge('tee', x, z);
      if (tee > -0.72 || edge('land', x, z) < 8.4 || edge('fairway', x, z) > -1.8 || edge('green', x, z) > -2.3 || edge('bunker', x, z) > -0.6) return null;
      const free = smooth(0.45, 2.2, Math.hypot(x - spot.x, z - spot.z));
      return free < 0.05 ? null : { x, z, tall: (0.2 + r() * 0.25) * (0.55 + noise(x * 0.8, z * 0.8) * 0.75) * (tee > -1.5 ? 0.6 : 1) * (1 + d * 0.012) * (0.25 + 0.75 * free), wide: 1 + d * 0.05 };
    });
    this.short.plan(seed + 1, (r) => {
      const d = Math.pow(r(), 0.62) * 18, a = heading + (r() - 0.5) * 1.9, x = spot.x - dx * 6 + Math.sin(a) * d, z = spot.z - dz * 6 - Math.cos(a) * d;
      if (edge('tee', x, z) < 0.03 && (edge('fairway', x, z) < 0.05 || edge('green', x, z) > -2.3 || edge('bunker', x, z) > -0.6)) return null;
      return { x, z, tall: (0.045 + r() * 0.05) * (1 - smooth(12, 18, d) * 0.7), wide: 0.62 };
    });
  }
  /** Ein paar Millisekunden weiterrechnen, während der Ball noch fliegt. */
  work(ms: number): void { const until = performance.now() + ms; if (this.tall.step(until)) this.short.step(until); }
  show(): void { this.tall.show(); this.short.show(); }
}
