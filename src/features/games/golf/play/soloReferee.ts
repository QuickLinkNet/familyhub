import type { Wind } from '../model/flight.ts';
import { legsOf } from '../model/legs.ts';
import type { Leg, Mode, Setup } from '../model/legs.ts';
import { resultOf } from '../model/standings.ts';
import type { Result } from '../model/standings.ts';
import { startLie } from '../model/stroke.ts';
import type { Lie, Stroke } from '../model/stroke.ts';
import type { Player, Referee } from './referee.ts';
import { Streaks } from './streaks.ts';

/** Zum Kennenlernen weht ein leichter Wind aus Westen. Danach jedes Mal ein anderer. */
const GENTLE: Wind = { x: 2.6, z: -1.2 };
const breeze = (): Wind => { const a = Math.random() * 6.283, force = 1 + Math.random() * 3; return { x: Math.cos(a) * force, z: Math.sin(a) * force }; };

/** Allein auf der Bahn: das Gerät entscheidet selbst. */
export class SoloReferee implements Referee {
  game = 1;
  leg = 0;
  wind: Wind;
  lies: Lie[];
  card: Result[][] = [];
  readonly mode: Mode;
  readonly legs: Leg[];
  readonly players: Player[];
  readonly streaks = new Streaks();
  /** `first`: zum Kennenlernen mit leichtem Wind. */
  constructor(me: Player, setup: Setup, first: boolean) {
    this.players = [me]; this.mode = setup.mode; this.legs = legsOf(setup);
    this.lies = [startLie(this.legs[0].spot)];
    this.wind = first ? GENTLE : breeze();
  }
  get last(): boolean { return this.leg === this.legs.length - 1; }
  /** Weiter zur nächsten Bahn. Die Turbo-Ladung kommt mit. */
  advance(): void { const [{ charge }] = this.lies; this.leg++; this.lies = [startLie(this.legs[this.leg].spot, charge)]; this.wind = breeze(); }
  again(): void { this.leg = 0; this.card = []; this.lies = [startLie(this.legs[0].spot)]; this.wind = breeze(); this.game++; }
  next() { return this.lies[0].over ? 'done' as const : 0; }
  struck(_: number, __: Stroke, lie: Lie): void { this.lies = [lie]; if (lie.over) this.card = [...this.card, [resultOf(lie)]]; }
  incoming() { return null; }
}
