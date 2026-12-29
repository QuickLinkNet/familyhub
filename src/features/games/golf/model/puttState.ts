import type { Spot } from './course.ts';
import { clamp, mix, smooth } from './noise.ts';
import type { Aiming } from './aiming.ts';
import type { Course, Flight, Spin } from './flight.ts';
import { ITEMS } from './items.ts';
import type { ItemId } from './items.ts';
import { putt, solvePutt } from './putt.ts';
import type { Stroke } from './stroke.ts';

/** Putten: gleiche Bedienung wie jeder Schlag. Die Linie zeigt, wie das Gefälle den Ball zieht. */
export class PuttState implements Aiming {
  readonly mode = 'putt';
  readonly power = { min: 0.05, max: 1 };
  readonly spin: Spin = { top: 0, side: 0 };
  readonly far: number;
  readonly boost = '';
  readonly charge: number;
  item: ItemId | '' = '';
  shot = { aim: 0, power: 0.5 };
  flight!: Flight;
  target: Spot;
  changed = () => {};
  /** Volle Kraft ist gut doppelt so schnell wie nötig: so lässt sich jede Entfernung fein einstellen. */
  private readonly top: number;
  private readonly course: Course;
  readonly from: Spot;
  constructor(course: Course, from: Spot, charge = 0) {
    const { pin } = course.hole;
    this.course = course; this.from = from; this.charge = charge; this.target = { ...pin };
    this.far = Math.hypot(pin.x - from.x, pin.z - from.z);
    this.top = 1.9 * Math.sqrt(3 * this.far + 1.1);
    this.aimAt(pin.x, pin.z);
  }
  get gaze(): number { return this.shot.aim; }
  get label() { return { name: 'Putter', reach: this.flight.holed ? 'geht rein' : 'geht vorbei' }; }
  /** Nah am Loch rastet die Hilfe ein und rechnet das Gefälle mit. */
  aimAt(x: number, z: number): void {
    const { pin } = this.course.hole, hole = Math.hypot(x - pin.x, z - pin.z) < Math.max(0.7, this.far * 0.08), to = hole ? pin : { x, z };
    if (Math.hypot(to.x - this.from.x, to.z - this.from.z) < 0.3 && this.flight) return;
    const { aim, speed } = solvePutt(this.course, this.from, to, hole ? 1.05 : 0.15);
    this.shot = { aim, power: clamp(speed / this.top, this.power.min, this.power.max) };
    this.moved();
  }
  setPower(power: number): void { this.shot = { ...this.shot, power: clamp(power, this.power.min, this.power.max) }; this.moved(); }
  turn(by: number): void { this.shot = { ...this.shot, aim: this.shot.aim + by * 0.6 }; this.moved(); }
  nextClub(): void {}
  setSpin(): void {}
  allows(): boolean { return false; }
  setBoost(): void {}
  setItem(item: ItemId | ''): void { this.item = item && ITEMS[item].putt ? item : ''; this.changed(); }
  /** Kurze Putts verzeihen viel, lange verlangen die goldene Mitte. */
  get risk() { const k = smooth(1.5, 17, this.far), sure = this.item === 'zielwasser' ? 2 : 1; return { good: Math.min(30, mix(27, 13, k) * sure), perfect: mix(9, 2, k) * sure, speed: mix(1.7, 2.6, k) }; }
  hit({ miss }: Stroke): Flight { const slip = mix(0.32, 0.62, smooth(3, 13, this.far)); return putt(this.course, this.from, this.shot.aim + miss * slip, this.shot.power * this.top * (1 - Math.abs(miss) * 0.3)); }
  stroke(miss: number, at: number): Stroke { return { ...this.shot, club: 0, top: 0, side: 0, miss, boost: '', item: this.item, at }; }
  take({ aim, power, item }: Stroke): void { this.item = item; this.shot = { aim, power }; this.moved(); }
  private moved(): void {
    this.flight = putt(this.course, this.from, this.shot.aim, this.shot.power * this.top);
    const { x, z } = this.flight.rest;
    this.target = { x, z };
    this.changed();
  }
}
