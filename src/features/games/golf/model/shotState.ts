import { driftOf } from './aiming.ts';
import type { Aiming, Drift } from './aiming.ts';
import { SLOT, START, TRICKS } from './boost.ts';
import type { Boost } from './boost.ts';
import { atTee } from './course.ts';
import type { Ground, Spot } from './course.ts';
import { CLUBS, fly, solve } from './flight.ts';
import type { Course, Flight, Shot, Spin, Wind } from './flight.ts';
import type { ItemId } from './items.ts';
import { clamp, mix, smooth } from './noise.ts';
import type { Stroke } from './stroke.ts';

/** Welche Schläger die Lage erlaubt (Plätze in `CLUBS`). Den Driver gibt es nur am Abschlag. */
const ALLOWED: Record<Ground, number[]> = { tee: [0, 1, 2, 3], fairway: [1, 2, 3], green: [3], rough: [2, 3], beach: [2, 3], bunker: [2, 3], water: [3] };
/** Schlechte Lage, schmalere Trefferzone. */
const EASE: Record<Ground, number> = { tee: 1, fairway: 1, green: 1, rough: 0.82, beach: 0.78, bunker: 0.72, water: 1 };
const CALM: Wind = { x: 0, z: 0 };
/** Winkel auf eine halbe Drehung nach links oder rechts bringen. */
const half = (a: number) => a - Math.round(a / (2 * Math.PI)) * 2 * Math.PI;

/** Alles, was ein Schlag braucht. Wischen, Regler, Schläger, Drall, Turbo und Helfer ändern nur diese eine Stelle. */
export class ShotState implements Aiming {
  readonly mode = 'shot';
  readonly power = { min: 0.1, max: 1 };
  readonly lie: Ground;
  readonly from: Spot;
  club: number;
  spin: Spin = { top: 0, side: 0 };
  boost: Boost = '';
  item: ItemId | '' = '';
  shot!: Shot;
  flight!: Flight;
  target: Spot = { x: 0, z: 0 };
  /** Wie weit jeder Schläger mit dem gewählten Turbo trägt. */
  reach: number[];
  helped: boolean;
  changed = () => {};
  private readonly base: number;
  private readonly course: Course;
  private readonly weather: Wind;
  private readonly meter: number;
  constructor(course: Course, from: Spot, wind: Wind, charge = START, helped = true) {
    const { pin } = course.hole;
    this.course = course; this.from = from; this.weather = wind; this.meter = charge; this.helped = helped;
    this.lie = course.ground(from.x, from.z);
    this.club = this.clubs[0];
    this.base = Math.atan2(pin.x - from.x, -(pin.z - from.z));
    this.reach = this.reaches();
    this.club = this.fitting(Math.hypot(pin.x - from.x, pin.z - from.z));
  }
  get longest(): number { return this.reach[this.clubs[0]]; }
  get label() { return { name: CLUBS[this.club].name, reach: `bis ${Math.round(this.reach[this.club])} m` }; }
  get charge(): number { return this.meter + (this.item === 'saft' ? SLOT : 0); }
  /** Cobra und Spike brauchen einen langen Schläger. */
  private get clubs(): number[] { const all = ALLOWED[this.lie]; return TRICKS[this.boost].long ? all.filter((c) => c < 2) : all; }
  private get wind(): Wind { return this.item === 'windstille' ? CALM : this.weather; }
  /** Ohne Zielhilfe rechnet die Vorschau, als wäre es windstill. */
  private get seen(): Wind { return this.helped ? this.wind : CALM; }
  private get extra() { return { boost: this.boost, sure: this.item === 'klee' }; }
  private reaches(): number[] {
    return CLUBS.map((club) => fly(this.course, { ...this.from, aim: this.base, power: 1, club, spin: this.spin, miss: 0, ...this.extra }, this.seen, true).carry);
  }

  /** Der kürzeste Schläger, der noch bequem hinkommt. */
  private fitting(far: number): number { return [...this.clubs].reverse().find((c) => this.reach[c] * 0.88 >= far) ?? this.clubs[0]; }

  /** Ein Vorschlag: Richtung, Kraft und bei Bedarf der passende Schläger stellen sich von selbst ein. */
  aimAt(x: number, z: number, keepClub = false): void {
    const { from, reach } = this, angle = this.limit(this.toward({ x, z }));
    const far = clamp(Math.hypot(x - from.x, z - from.z), 3, keepClub ? reach[this.club] : this.longest);
    if (!keepClub && (far > reach[this.club] * 0.97 || far < reach[this.club] * 0.42)) this.club = this.fitting(far);
    this.solve(from.x + Math.sin(angle) * far, from.z - Math.cos(angle) * far);
  }
  setPower(power: number): void { this.strength({ power: clamp(power, this.power.min, this.power.max) }); }
  pull(power: number): void { this.shot = { ...this.shot, power: clamp(power, this.power.min, this.power.max) }; this.moved(); }
  /** Die Kraft bleibt, wie sie ist: ein anderer Schläger trägt also weiter oder kürzer. */
  nextClub(): void { this.club = this.clubs[(this.clubs.indexOf(this.club) + 1) % this.clubs.length]; this.strength({ club: CLUBS[this.club] }); }
  turn(by: number): void { const { lead } = this; this.shot = { ...this.shot, aim: this.limit(this.shot.aim - lead + by) + lead }; this.moved(); }
  /** Eine Kurve startet weit neben dem Ziel. Die Kamera schaut dazwischen, damit beides im Bild bleibt. */
  get gaze(): number { return this.shot.aim - this.lead * 0.7; }
  /** Bei den Power-Kurven startet der Ball weit neben dem Ziel: um so viel (Bogenmaß). */
  private get lead(): number { return TRICKS[this.boost].curve ? this.shot.aim - this.toward(this.target) : 0; }
  setSpin(top: number, side: number): void { this.spin = { top, side }; this.solve(this.target.x, this.target.z); }

  help(on: boolean): void {
    if (on === this.helped) return;
    this.helped = on; this.reach = this.reaches();
    this.aimAt(this.target.x, this.target.z, true);
  }
  drift(): Drift | null {
    if (this.helped) return null;
    const { path, land } = fly(this.course, this.shot, this.wind, true), { aim } = this.shot;
    return driftOf(path[land][0] - this.target.x, path[land][2] - this.target.z, aim);
  }

  allows(boost: Boost): boolean { const { cost, long } = TRICKS[boost]; return this.charge >= cost * SLOT && (!long || ALLOWED[this.lie].some((c) => c < 2)); }
  setBoost(boost: Boost): void {
    const next = boost === this.boost || !this.allows(boost) ? '' : boost, { x, z } = this.target;
    this.change(next, this.item);
    if (!this.flight) return;
    // Turbo heißt volle Kraft mit dem längsten Schläger, solange die Fahne außer Reichweite liegt. Alles andere behält sein Ziel
    const { pin } = this.course.hole, near = Math.hypot(pin.x - this.from.x, pin.z - this.from.z) < this.longest;
    if (near || (next !== 'turbo' && next !== 'super')) { this.aimAt(x, z); return; }
    this.club = this.clubs[0];
    this.shot = { ...this.shot, power: 1, club: CLUBS[this.club], ...this.extra };
    this.moved();
  }
  setItem(item: ItemId | ''): void {
    const { x, z } = this.target, { power } = this.shot;
    this.change(this.boost, item);
    if (!this.allows(this.boost)) this.change('', item);
    if ((this.boost === 'turbo' || this.boost === 'super') && power === 1) { this.shot = { ...this.shot, ...this.extra }; this.moved(); }
    else this.aimAt(x, z, this.clubs.includes(this.club));
  }
  private change(boost: Boost, item: ItemId | ''): void {
    this.boost = boost; this.item = item;
    if (!this.clubs.includes(this.club)) this.club = this.clubs[0];
    this.reach = this.reaches();
  }

  /** Volle Kraft ist riskanter: die Zone wird schmaler, der Zeiger schneller. */
  get risk() {
    const k = smooth(0.72, 1, this.shot.power), e = (this.item === 'klee' ? 1 : EASE[this.lie]) * TRICKS[this.boost].zone, sure = this.item === 'zielwasser' ? 2 : 1;
    return { good: mix(21, 11, k) * e * (sure > 1 ? 1.3 : 1), perfect: mix(2.8, 1.9, k) * e * sure, speed: mix(1.9, 2.7, k) };
  }
  stroke(miss: number, at: number): Stroke { return { aim: this.shot.aim, power: this.shot.power, club: this.club, ...this.spin, miss, boost: this.boost, item: this.item, at }; }
  take({ aim, power, club, top, side, boost, item }: Stroke): void {
    this.change(boost, item);
    this.club = club; this.spin = { top, side };
    this.shot = { ...this.from, aim, power, club: CLUBS[club], spin: this.spin, miss: 0, ...this.extra };
    this.moved();
  }
  hit({ miss, at }: Stroke): Flight { return fly(this.course, { ...this.shot, miss }, this.wind, false, at); }

  /** Vom Abschlag aus begrenzt die Bahn den Blick, sonst darf man sich weit drehen. */
  private limit(aim: number): number {
    const [left, right] = atTee(this.from) ? this.course.hole.turn : [-1.5, 1.5], off = half(aim - this.base);
    return this.base + clamp(off, left, right);
  }
  private toward({ x, z }: Spot): number { return Math.atan2(x - this.from.x, -(z - this.from.z)); }
  private get landing(): Spot { const { path, land } = fly(this.course, this.shot, this.seen, true), [x, , z] = path[land]; return { x, z }; }
  /** Stärke ändern, Richtung behalten: Wer den Ball in einer Kurve spielt, dem rutschte das Ziel sonst zur Seite weg. */
  private strength(part: Partial<Shot>): void {
    const way = this.toward(this.target), bent = !!TRICKS[this.boost].curve || !!this.spin.side;
    this.shot = { ...this.shot, ...part };
    for (let i = 0; bent && i < 2; i++) this.shot = { ...this.shot, aim: this.shot.aim + half(way - this.toward(this.landing)) };
    this.moved();
  }
  private solve(x: number, z: number): void {
    this.shot = solve(this.course, this.from, { x, z }, CLUBS[this.club], this.seen, this.spin, this.extra);
    this.moved();
  }
  private moved(): void {
    this.target = this.landing;
    this.flight = fly(this.course, this.shot, this.seen);
    this.changed();
  }
}
