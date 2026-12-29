import * as THREE from 'three';
import { mix, smooth } from '../model/noise';

/** Tageszeiten. Jede Farbe, die sich mit dem Licht ändert, steht nur hier. */
const DAY = {
  skyTop: '#1f8fe0', skyMid: '#6cc6f2', skyLow: '#fdf0d2', haze: '#c4e6f2', halo: '#ffd999',
  sun: '#fff0cf', ambientSky: '#bfe3ff', ambientGround: '#e2d9ae', rim: '#777f8a',
  shallow: '#7ff0dc', mid: '#1fc3d6', deep: '#0f7fc9', waterSky: '#bfe9ff', glint: '#ffffff',
  cloudLow: '#bcd9f3', cloudHigh: '#ffffff', cloudWarm: '#fff3dc',
};
type ToneName = keyof typeof DAY;
const DUSK: Record<ToneName, string> = {
  skyTop: '#2b3c98', skyMid: '#c56aa4', skyLow: '#ffb05a', haze: '#e79a8c', halo: '#ff9a4a',
  sun: '#ffbb74', ambientSky: '#b6b2f2', ambientGround: '#c08a78', rim: '#b0785e',
  shallow: '#7fd6c4', mid: '#4a8fc0', deep: '#3a4f9e', waterSky: '#ffb98a', glint: '#ffc777',
  cloudLow: '#8067ad', cloudHigh: '#ff9f8f', cloudWarm: '#ffe3a0',
};
const NAMES = Object.keys(DAY) as ToneName[];
const day = Object.fromEntries(NAMES.map((n) => [n, new THREE.Color(DAY[n])])) as Record<ToneName, THREE.Color>;
const evening = Object.fromEntries(NAMES.map((n) => [n, new THREE.Color(DUSK[n])])) as Record<ToneName, THREE.Color>;

const from = (turn: number, up: number) => { const a = (turn * Math.PI) / 180, e = (up * Math.PI) / 180; return new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)); };
const NOON = new THREE.Vector3(-0.62, 0.72, 0.42).normalize();
const SUNSET = { light: from(19, 21), disc: from(17, 5.4) };

/** Lebende Werte: Materialien verweisen direkt auf diese Objekte und färben sich von selbst mit. */
export const tone = Object.fromEntries(NAMES.map((n) => [n, day[n].clone()])) as Record<ToneName, THREE.Color>;
export const evenings = { value: 0 };
export const sunLight = NOON.clone();
export const sunDisc = NOON.clone();
export const power = { sun: 2.9, ambient: 1.75, bias: 0.06 };

const arc = (a: THREE.Vector3, b: THREE.Vector3, k: number, out: THREE.Vector3) => {
  const angle = a.angleTo(b), s = Math.sin(angle);
  out.copy(a).multiplyScalar(Math.sin((1 - k) * angle) / s).addScaledVector(b, Math.sin(k * angle) / s);
};

/** 0 = Mittag, 1 = Sonnenuntergang. Dazwischen läuft die Sonne wirklich über den Himmel. */
export function setMood(k: number): void {
  evenings.value = k;
  // Farben kippen erst, wenn die Sonne schon tief steht
  const late = smooth(0.35, 1, k);
  for (const n of NAMES) tone[n].lerpColors(day[n], evening[n], late);
  arc(NOON, SUNSET.light, k, sunLight); arc(NOON, SUNSET.disc, k, sunDisc);
  power.sun = mix(2.9, 4.3, late); power.ambient = mix(1.75, 2.05, late); power.bias = mix(0.06, 0.14, late);
}

/** Zeitraffer zwischen den Tageszeiten. */
export class DayClock {
  private goal = 0;
  private k = 0;
  private readonly length: number;
  /** Beginnt immer bei Tag, auch wenn die vorige Runde am Abend endete. */
  constructor(length = 4.2) { this.length = length; setMood(0); }
  get evening(): boolean { return this.goal === 1; }
  get running(): boolean { return this.k !== this.goal; }
  jump(evening: boolean): void { this.goal = this.k = evening ? 1 : 0; setMood(this.k); }
  go(evening: boolean): void { this.goal = evening ? 1 : 0; }
  tick(dt: number): boolean {
    if (!this.running) return false;
    const step = dt / this.length;
    this.k = this.goal > this.k ? Math.min(this.goal, this.k + step) : Math.max(this.goal, this.k - step);
    setMood(this.k * this.k * (3 - 2 * this.k));
    return true;
  }
}
