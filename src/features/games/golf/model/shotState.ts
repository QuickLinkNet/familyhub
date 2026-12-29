import { PIN, TEE } from './course.ts';
import type { Ground, Spot } from './course.ts';
import { clamp, mix, smooth } from './noise.ts';
import type { Aiming } from './aiming.ts';
import { CLUBS, fly, solve } from './flight.ts';
import type { Stroke } from './stroke.ts';
import type { Course, Flight, Shot, Spin, Wind } from './flight.ts';

/** Welche Schläger die Lage erlaubt (Plätze in `CLUBS`). Den Driver gibt es nur am Abschlag. */
const ALLOWED: Record<Ground, number[]> = { tee: [0, 1, 2, 3], fairway: [1, 2, 3], green: [3], rough: [2, 3], beach: [2, 3], bunker: [2, 3], water: [3] };
/** Schlechte Lage, schmalere Trefferzone. */
const EASE: Record<Ground, number> = { tee: 1, fairway: 1, green: 1, rough: 0.82, beach: 0.78, bunker: 0.72, water: 1 };

/** Alles, was ein Schlag braucht. Tippen, Regler, Schläger und Drall ändern nur diese eine Stelle. */
export class ShotState implements Aiming {
  readonly mode = 'shot';
  readonly power = { min: 0.1, max: 1 };
  readonly lie: Ground;
  readonly reach: number[];
  club: number;
  spin: Spin = { top: 0, side: 0 };
  shot!: Shot;
  flight!: Flight;
  target: Spot = { x: 0, z: 0 };
  changed = () => {};
  private readonly base: number;
  private readonly clubs: number[];
  private readonly course: Course;
  readonly from: Spot;
  private readonly wind: Wind;
  constructor(course: Course, from: Spot, wind: Wind) {
    this.course = course; this.from = from; this.wind = wind;
    this.lie = course.ground(from.x, from.z);
    this.clubs = ALLOWED[this.lie];
    this.club = this.clubs[0];
    this.base = Math.atan2(PIN.x - from.x, -(PIN.z - from.z));
    this.reach = CLUBS.map((club) => fly(course, { ...from, aim: this.base, power: 1, club, spin: this.spin, miss: 0 }, wind, true).carry);
  }
  get longest(): number { return this.reach[this.clubs[0]]; }
  get label() { return { name: CLUBS[this.club].name, reach: `bis ${Math.round(this.reach[this.club])} m` }; }

  /** Ziel antippen: Richtung, Kraft und bei Bedarf der passende Schläger stellen sich von selbst ein. */
  aimAt(x: number, z: number, keepClub = false): void {
    const { from, reach } = this, angle = this.limit(Math.atan2(x - from.x, -(z - from.z)));
    const far = clamp(Math.hypot(x - from.x, z - from.z), 3, keepClub ? reach[this.club] : this.longest);
    if (!keepClub && (far > reach[this.club] * 0.97 || far < reach[this.club] * 0.42)) this.club = [...this.clubs].reverse().find((c) => reach[c] * 0.88 >= far) ?? this.clubs[0];
    this.solve(from.x + Math.sin(angle) * far, from.z - Math.cos(angle) * far);
  }
  setPower(power: number): void { this.shot = { ...this.shot, power: clamp(power, this.power.min, this.power.max) }; this.moved(); }
  turn(by: number): void { this.shot = { ...this.shot, aim: this.limit(this.shot.aim + by) }; this.moved(); }
  nextClub(): void { const { x, z } = this.target; this.club = this.clubs[(this.clubs.indexOf(this.club) + 1) % this.clubs.length]; this.aimAt(x, z, true); }
  setSpin(top: number, side: number): void { this.spin = { top, side }; this.solve(this.target.x, this.target.z); }

  /** Volle Kraft ist riskanter: die Zone wird schmaler, der Zeiger schneller. */
  get risk() { const k = smooth(0.72, 1, this.shot.power), e = EASE[this.lie]; return { good: mix(21, 11, k) * e, perfect: mix(2.8, 1.9, k) * e, speed: mix(1.9, 2.7, k) }; }
  hit(miss: number): Flight { return fly(this.course, { ...this.shot, miss }, this.wind); }
  stroke(miss: number): Stroke { return { aim: this.shot.aim, power: this.shot.power, club: this.club, ...this.spin, miss }; }
  take({ aim, power, club, top, side }: Stroke): void {
    this.club = club; this.spin = { top, side };
    this.shot = { ...this.from, aim, power, club: CLUBS[club], spin: this.spin, miss: 0 };
    this.moved();
  }

  /** Vom Abschlag aus begrenzt die Bucht den Blick, sonst darf man sich weit drehen. */
  private limit(aim: number): number {
    const tee = this.from.x === TEE.x && this.from.z === TEE.z, off = aim - this.base, full = off - Math.round(off / (2 * Math.PI)) * 2 * Math.PI;
    return this.base + clamp(full, tee ? -1.08 : -1.5, tee ? 0.5 : 1.5);
  }
  private solve(x: number, z: number): void {
    this.shot = solve(this.course, this.from, { x, z }, CLUBS[this.club], this.wind, this.spin);
    this.moved();
  }
  private moved(): void {
    const air = fly(this.course, this.shot, this.wind, true), [x, , z] = air.path[air.land];
    this.target = { x, z };
    this.flight = fly(this.course, this.shot, this.wind);
    this.changed();
  }
}
