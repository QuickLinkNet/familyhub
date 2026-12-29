import { PIN } from './course.ts';
import type { Spot } from './course.ts';
import { clamp, mix, smooth } from './noise.ts';
import type { Aiming } from './aiming.ts';
import type { Course, Flight, Spin } from './flight.ts';
import { putt, solvePutt } from './putt.ts';
import type { Stroke } from './stroke.ts';

/** Putten: gleiche Bedienung wie jeder Schlag. Die Linie zeigt, wie das Gefälle den Ball zieht. */
export class PuttState implements Aiming {
  readonly mode = 'putt';
  readonly power = { min: 0.05, max: 1 };
  readonly spin: Spin = { top: 0, side: 0 };
  readonly far: number;
  shot = { aim: 0, power: 0.5 };
  flight!: Flight;
  target: Spot = { ...PIN };
  changed = () => {};
  /** Volle Kraft ist gut doppelt so schnell wie nötig: so lässt sich jede Entfernung fein einstellen. */
  private readonly top: number;
  private readonly course: Course;
  readonly from: Spot;
  constructor(course: Course, from: Spot) {
    this.course = course; this.from = from;
    this.far = Math.hypot(PIN.x - from.x, PIN.z - from.z);
    this.top = 1.9 * Math.sqrt(3 * this.far + 1.1);
    this.aimAt(PIN.x, PIN.z);
  }
  get label() { return { name: 'Putter', reach: this.flight.holed ? 'geht rein' : 'geht vorbei' }; }
  /** Nah am Loch rastet die Hilfe ein und rechnet das Gefälle mit. */
  aimAt(x: number, z: number): void {
    const hole = Math.hypot(x - PIN.x, z - PIN.z) < Math.max(0.7, this.far * 0.08), to = hole ? PIN : { x, z };
    if (Math.hypot(to.x - this.from.x, to.z - this.from.z) < 0.3 && this.flight) return;
    const { aim, speed } = solvePutt(this.course, this.from, to, hole ? 1.05 : 0.15);
    this.shot = { aim, power: clamp(speed / this.top, this.power.min, this.power.max) };
    this.moved();
  }
  setPower(power: number): void { this.shot = { ...this.shot, power: clamp(power, this.power.min, this.power.max) }; this.moved(); }
  turn(by: number): void { this.shot = { ...this.shot, aim: this.shot.aim + by * 0.6 }; this.moved(); }
  nextClub(): void {}
  setSpin(): void {}
  /** Kurze Putts verzeihen viel, lange verlangen die goldene Mitte. */
  get risk() { const k = smooth(1.5, 17, this.far); return { good: mix(27, 13, k), perfect: mix(9, 2, k), speed: mix(1.7, 2.6, k) }; }
  hit(miss: number): Flight { const slip = mix(0.32, 0.62, smooth(3, 13, this.far)); return putt(this.course, this.from, this.shot.aim + miss * slip, this.shot.power * this.top * (1 - Math.abs(miss) * 0.3)); }
  stroke(miss: number): Stroke { return { ...this.shot, club: 0, top: 0, side: 0, miss }; }
  take({ aim, power }: Stroke): void { this.shot = { aim, power }; this.moved(); }
  private moved(): void {
    this.flight = putt(this.course, this.from, this.shot.aim, this.shot.power * this.top);
    const { x, z } = this.flight.rest;
    this.target = { x, z };
    this.changed();
  }
}
