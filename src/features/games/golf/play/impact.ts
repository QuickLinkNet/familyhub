import * as THREE from 'three';
import { Booms } from '../fx/booms';
import { Marker } from '../fx/marker';
import type { Particles } from '../fx/particles';
import { Ribbon } from '../fx/ribbon';
import { PLAIN } from '../golfer/wardrobe';
import type { Glow } from '../golfer/wardrobe';
import type { Boost } from '../model/boost';
import { along, RATE } from '../model/flight';
import type { Bounce, Flight } from '../model/flight';
import type { Sound } from '../sound/sound';
import type { Stage } from '../world/stage';

interface Style extends Glow {
  sparks: string[];
  /** Druckwelle beim ersten Aufkommen (Meter) und wie sehr die Kamera wackelt. */
  wave: number; jolt: number;
}
const STYLE: Record<Exclude<Boost, ''>, Style> = {
  turbo: { color: '#ff3d0c', core: '#ffe07a', sparks: ['#ff4a1c', '#ff8a3c', '#ffd23e'], wave: 6, jolt: 0.25 },
  super: { color: '#ff1f4b', core: '#fff3c4', sparks: ['#ff1f4b', '#ff8a3c', '#ffd23e', '#ffffff'], wave: 8, jolt: 0.4 },
  tomahawk: { color: '#8b3dff', core: '#f3d4ff', sparks: ['#8b3dff', '#c58bff', '#ffffff', '#ffcf2e'], wave: 14, jolt: 1 },
  cobra: { color: '#12b04a', core: '#eaffb0', sparks: ['#12b04a', '#8ef05c', '#eaffb0'], wave: 6, jolt: 0.25 },
  spike: { color: '#1f6bff', core: '#d9f4ff', sparks: ['#1f6bff', '#7cc4ff', '#ffffff'], wave: 10, jolt: 0.8 },
  drall: { color: '#ff2f9a', core: '#ffe3f3', sparks: ['#ff2f9a', '#ff9fd0', '#ffffff'], wave: 4, jolt: 0.15 },
  links: { color: '#00b39f', core: '#d8fff6', sparks: ['#00b39f', '#7ff0dc', '#ffffff'], wave: 5, jolt: 0.2 },
  rechts: { color: '#00b39f', core: '#d8fff6', sparks: ['#00b39f', '#7ff0dc', '#ffffff'], wave: 5, jolt: 0.2 },
  eis: { color: '#38b6ff', core: '#ffffff', sparks: ['#ffffff', '#c9f2ff', '#7fd8ff'], wave: 5, jolt: 0.2 },
};
/** Gekaufte Schweife behalten ihre Farbe, der schlichte nimmt die des Spezialschlags an. */
export const glowFor = (glow: Glow, boost: Boost): Glow => (boost && glow.color === PLAIN.color ? STYLE[boost] : glow);

/** Was einen Spezialschlag im Bild besonders macht: Knall am Schläger, Wende im Flug, Einschlag, Eisspur. */
export class Impact {
  private readonly booms = new Booms();
  private readonly wave: Marker;
  private readonly frost = new Ribbon(40, { color: '#8fe3ff', core: '#ffffff', width: 40, opacity: 0.9 });
  private spread = { age: 9, size: 1, x: 0, z: 0 };
  private boost: Boost = '';
  /** Punkte auf der Flugbahn: Wende in der Luft und Rutschen über das Wasser. */
  private twist = Infinity;
  private ice: [number, number] | null = null;
  private melt = 0;
  private spray = 0;
  private landed = false;
  private shaken = 0;
  private readonly stage: Stage;
  private readonly sound: Sound;
  private readonly particles: Particles;
  constructor(stage: Stage, sound: Sound, particles: Particles) {
    this.stage = stage; this.sound = sound; this.particles = particles;
    this.wave = new Marker(stage.fields, '#ffffff', false); this.wave.opacity = 0;
    stage.scene.add(this.booms.group, this.wave.mesh, this.frost.mesh);
  }
  private get style(): Style | null { return this.boost ? STYLE[this.boost] : null; }
  /** Erschütterung seit dem letzten Bild. */
  jolt(): number { const { shaken } = this; this.shaken = 0; return shaken; }

  /** Flug vorbereiten, auch für die Wiederholung ab Punkt `from`. */
  plan(f: Flight, boost: Boost, from = 0): void {
    const { path, bounces } = f, first = bounces[0]?.at ?? Infinity, { height } = this.stage.fields;
    this.boost = boost; this.landed = from > f.land; this.melt = 0;
    const turn = boost === 'cobra' ? RATE * 0.75 : boost === 'spike' ? path.reduce((best, p, i) => (p[1] > path[best][1] ? i : best), 0) : Infinity;
    this.twist = turn < first && turn > from ? turn : Infinity;
    const start = bounces.find(({ ground }) => ground === 'ice')?.at;
    let end = start ?? 0;
    while (end < path.length - 1 && height(path[end + 1][0], path[end + 1][2]) < 0) end++;
    this.ice = start === undefined ? null : [start, end];
    this.frost.clear();
  }
  /** Der Schläger trifft. */
  start(f: Flight, at: THREE.Vector3): void {
    const { style, boost } = this;
    if (!style) return;
    const way = this.way(f, 1);
    this.particles.burst('fire', at, boost === 'super' ? 1.3 : 0.9, 1, style.sparks);
    this.booms.fire(at.clone().addScaledVector(way, 1.2), 2.6, style.color, way);
    if (boost === 'super') this.booms.fire(at.clone().addScaledVector(way, 3), 4, style.core, way, 0.7);
    this.shaken = Math.max(this.shaken, 0.3);
    this.sound.play('turbo', 0.9, boost === 'super' ? 0.86 : 1);
  }
  /** Einmal pro Bild im Flug. `k` ist der Punkt auf der Bahn. */
  fly(f: Flight, k: number, at: THREE.Vector3, dt: number): void {
    const { style, ice } = this;
    if (!style) return;
    if (k >= this.twist) {
      this.twist = Infinity;
      this.booms.fire(at, 9, style.color, this.way(f, k), 0.6);
      this.particles.burst('spark', at, 1.4, 3.2, style.sparks);
      this.sound.play(this.boost === 'spike' ? 'dive' : 'zip', 0.7);
    }
    const sliding = ice !== null && k >= ice[0] && k < ice[1];
    // Funken im Schweif, solange der Ball fliegt, und Eissplitter auf dem Wasser
    if ((k < f.land || sliding) && (this.spray += dt) > 0.05) {
      this.spray = 0;
      if (k > 6) this.particles.burst(sliding ? 'ice' : 'spark', at, 0.3, sliding ? 1.3 : 2, style.sparks);
    }
    if (ice && k > ice[0] + 1) {
      const [a, b] = ice, to = Math.min(k, b);
      this.frost.sample(40, (i, out) => { along(f.path, (a + (to - a) * i) / RATE, out); out.y = 0.09; });
    }
  }
  /** Der Ball berührt etwas. */
  touch({ ground, force }: Bounce, at: THREE.Vector3): void {
    const { style, landed } = this;
    if (ground === 'mover') { this.shaken = Math.max(this.shaken, 0.5); return; }
    if (!style || ground === 'tree' || ground === 'water') return;
    if (ground === 'back') { this.particles.burst('spark', at, 1.6, 1.6, style.sparks); this.ripple(at, 4, style.color); this.sound.play('zip', 0.9, 1.2); return; }
    if (landed) return;
    this.landed = true;
    const hard = Math.min(1, 0.4 + force / 20);
    this.ripple(at, style.wave * hard, style.color);
    this.particles.burst('spark', at, 1.5 * hard, 2.2, style.sparks);
    this.shaken = Math.max(this.shaken, style.jolt * hard);
    if (style.jolt < 0.8) return;
    this.particles.burst('dust', at, 1.4, 2.6);
    this.booms.fire({ x: at.x, y: at.y + 0.3, z: at.z }, 5, style.core, new THREE.Vector3(0, 1, 0), 0.45);
    this.sound.play('boom', 0.95, this.boost === 'spike' ? 1.2 : 1);
  }
  /** Goldener Lichtblitz für einen perfekten Treffer. */
  glory(f: Flight, at: THREE.Vector3, run: number): void {
    const way = this.way(f, 1);
    this.particles.burst('flash', at); this.particles.burst('star', at, 1.2);
    for (let i = 0; i < Math.min(3, run); i++) this.booms.fire(at.clone().addScaledVector(way, 0.4 + i * 1.3), 2 + i * 0.9, '#ffcf2e', way, 0.5 + i * 0.12);
  }
  ripple(at: THREE.Vector3Like, size: number, color: string): void { this.spread = { age: 0, size, x: at.x, z: at.z }; this.wave.color = color; this.wave.set(at.x, at.z, 0.5); }
  tick(dt: number, camera: THREE.PerspectiveCamera, still: boolean): void {
    const { spread, wave, frost } = this, k = Math.min(1, (spread.age += dt) / 0.75);
    this.booms.tick(dt);
    if (spread.age - dt < 0.75) { wave.set(spread.x, spread.z, 0.5 + spread.size * (1 - (1 - k) ** 3)); wave.opacity = (1 - k) ** 1.4; }
    if (still) this.melt += dt;
    frost.opacity = Math.max(0, 1 - this.melt * 0.5);
    frost.face(camera, innerHeight);
  }
  clear(): void { this.boost = ''; this.frost.clear(); this.wave.opacity = 0; this.spread.age = 9; }
  /** Flugrichtung an einem Punkt der Bahn. */
  private way({ path }: Flight, k: number): THREE.Vector3 {
    const i = Math.min(path.length - 2, Math.max(0, Math.floor(k))), [a, b] = [path[i], path[i + 1]];
    const way = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    return way.lengthSq() > 1e-8 ? way.normalize() : new THREE.Vector3(0, 1, 0);
  }
}
