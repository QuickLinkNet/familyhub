import * as THREE from 'three';

export type Burst = 'grass' | 'sand' | 'water' | 'dust' | 'leaves' | 'star' | 'fire' | 'confetti' | 'spark' | 'flash' | 'ice';
interface Recipe { n: number; colors: string[]; size: [number, number]; up: [number, number]; out: number; life: [number, number]; fall: number; drag: number; shape: 0 | 1 | 2 }
const RECIPES: Record<Burst, Recipe> = {
  grass: { n: 34, colors: ['#5bb043', '#93d84f', '#3f8f3a', '#c9f07a'], size: [0.05, 0.13], up: [1.6, 5], out: 2.6, life: [0.5, 1.1], fall: 10, drag: 1.2, shape: 2 },
  sand: { n: 70, colors: ['#fbe6b4', '#e6c484', '#fff4d6'], size: [0.18, 0.6], up: [2, 8], out: 4, life: [0.5, 1.2], fall: 12, drag: 1.6, shape: 0 },
  water: { n: 90, colors: ['#ffffff', '#c9f6ff', '#7ff0dc'], size: [0.18, 0.7], up: [4, 13], out: 4.6, life: [0.6, 1.4], fall: 14, drag: 0.7, shape: 0 },
  dust: { n: 16, colors: ['#d8f2a0', '#a8dc4e', '#f3f7c9'], size: [0.12, 0.4], up: [0.8, 3], out: 2.4, life: [0.35, 0.8], fall: 7, drag: 2, shape: 0 },
  leaves: { n: 60, colors: ['#4fae3f', '#a8dc4e', '#f98bb4', '#2c7a3a'], size: [0.12, 0.3], up: [-1, 3], out: 3.4, life: [0.9, 2], fall: 2.6, drag: 2.2, shape: 2 },
  star: { n: 42, colors: ['#ffcf2e', '#fff3b0', '#ffffff', '#ff9f43'], size: [0.12, 0.34], up: [0.5, 5], out: 5, life: [0.45, 1], fall: 3, drag: 2.6, shape: 1 },
  fire: { n: 64, colors: ['#ff4a1c', '#ff8a3c', '#ffd23e', '#fff3b0'], size: [0.14, 0.5], up: [0.5, 7], out: 5.5, life: [0.3, 0.8], fall: -2, drag: 2.4, shape: 0 },
  confetti: { n: 130, colors: ['#ffcf2e', '#ff5d6c', '#5ab0ff', '#7be05f', '#c39bff'], size: [0.14, 0.34], up: [5, 13], out: 6, life: [1.4, 2.8], fall: 5, drag: 1.3, shape: 2 },
  spark: { n: 26, colors: ['#ffffff'], size: [0.08, 0.24], up: [-1, 4], out: 4, life: [0.35, 0.9], fall: 3, drag: 2.2, shape: 1 },
  flash: { n: 3, colors: ['#fff3b0', '#ffffff'], size: [1.1, 2.4], up: [0, 0.2], out: 0.1, life: [0.28, 0.45], fall: 0, drag: 1, shape: 1 },
  ice: { n: 34, colors: ['#ffffff', '#c9f2ff', '#7fd8ff'], size: [0.1, 0.32], up: [1, 5], out: 3, life: [0.4, 1], fall: 9, drag: 1.4, shape: 2 },
};
const MAX = 480;

/** Ein Vorrat an Teilchen für alles: Gras, Sand, Spritzer, Sterne, Konfetti. Ein einziger Zeichenaufruf. */
export class Particles {
  readonly mesh: THREE.Mesh;
  private readonly at = new Float32Array(MAX * 3);
  private readonly color = new Float32Array(MAX * 3);
  private readonly data = new Float32Array(MAX * 4); // Größe, Drehung, Deckkraft, Form
  private readonly speed = new Float32Array(MAX * 3);
  private readonly life = new Float32Array(MAX * 5); // Rest, Dauer, Fallen, Bremse, Größe
  private readonly live: THREE.InstancedBufferAttribute[];
  private next = 0;
  constructor() {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    this.live = [['iAt', this.at, 3], ['iColor', this.color, 3], ['iData', this.data, 4]].map(([name, a, n]) => {
      const at = new THREE.InstancedBufferAttribute(a as Float32Array, n as number).setUsage(THREE.DynamicDrawUsage);
      g.setAttribute(name as string, at);
      return at;
    });
    g.instanceCount = MAX;
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: `attribute vec3 iAt, iColor; attribute vec4 iData; varying vec2 q; varying vec3 c; varying vec2 k;
        void main(){ q = position.xy; c = iColor; k = iData.zw; float s = sin(iData.y), o = cos(iData.y);
          vec2 p = mat2(o, s, -s, o) * position.xy * iData.x; if (iData.w > 1.5) p.x *= abs(cos(iData.y * 1.7)) * .8 + .2;
          vec4 m = viewMatrix * vec4(iAt, 1.0); m.xy += p; gl_Position = projectionMatrix * m; }`,
      fragmentShader: `varying vec2 q; varying vec3 c; varying vec2 k;
        void main(){ float r = length(q), a;
          if (k.y < .5) a = smoothstep(1., .55, r);
          else if (k.y < 1.5) { float t = abs(q.x) * abs(q.y); a = smoothstep(.09, .02, t) * smoothstep(1., .2, r); }
          else a = smoothstep(1., .92, abs(q.x) * 1.5) * smoothstep(1., .92, abs(q.y));
          if (a * k.x < .01) discard;
          gl_FragColor = vec4(c, a * k.x);
          #include <colorspace_fragment>
        }`,
    }));
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 6;
  }
  /** `tones` ersetzt die Farben des Rezepts. */
  burst(kind: Burst, p: THREE.Vector3Like, force = 1, scale = 1, tones?: string[]): void {
    const r = RECIPES[kind], colors = tones ?? r.colors, c = new THREE.Color(), rnd = (a: number, b: number) => a + Math.random() * (b - a);
    for (let n = 0; n < Math.round(r.n * Math.min(1.4, force)); n++) {
      const i = this.next, a = Math.random() * Math.PI * 2, o = Math.sqrt(Math.random()) * r.out * force;
      this.next = (this.next + 1) % MAX;
      this.at.set([p.x, p.y + 0.05, p.z], i * 3);
      this.speed.set([Math.cos(a) * o, rnd(...r.up) * force, Math.sin(a) * o], i * 3);
      c.set(colors[Math.floor(Math.random() * colors.length)]).toArray(this.color, i * 3);
      const life = rnd(...r.life), size = rnd(...r.size) * scale;
      this.life.set([life, life, r.fall, r.drag, size], i * 5);
      this.data.set([size, Math.random() * 6.3, 1, r.shape], i * 4);
    }
    this.live[1].needsUpdate = true;
  }
  tick(dt: number): void {
    for (let i = 0; i < MAX; i++) {
      const l = i * 5, d = i * 4, p = i * 3;
      if (this.life[l] <= 0) { this.data[d + 2] = 0; continue; }
      this.life[l] -= dt;
      const slow = Math.exp(-this.life[l + 3] * dt);
      this.speed[p + 1] -= this.life[l + 2] * dt;
      for (let n = 0; n < 3; n++) { this.speed[p + n] *= slow; this.at[p + n] += this.speed[p + n] * dt; }
      const k = Math.max(0, this.life[l] / this.life[l + 1]);
      this.data[d] = this.life[l + 4] * (0.45 + 0.55 * k); this.data[d + 1] += dt * 5; this.data[d + 2] = Math.min(1, k * 2.2);
    }
    this.live[0].needsUpdate = this.live[2].needsUpdate = true;
  }
}
