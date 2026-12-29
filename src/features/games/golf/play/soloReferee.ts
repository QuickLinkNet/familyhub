import type { Who } from '../golfer/looks';
import { TEE } from '../model/course';
import type { Wind } from '../model/flight';
import type { Lie, Stroke } from '../model/stroke';
import { playerOf } from './referee';
import type { Player, Referee } from './referee';

const START: Lie = { ...TEE, strokes: 0, over: false, holed: false, careful: false };
/** Zum Kennenlernen weht ein leichter Wind aus Westen. Danach jedes Mal ein anderer. */
const GENTLE: Wind = { x: 2.6, z: -1.2 };
const breeze = (): Wind => { const a = Math.random() * 6.283, force = 1 + Math.random() * 3; return { x: Math.cos(a) * force, z: Math.sin(a) * force }; };

/** Allein auf der Bahn: das Gerät entscheidet selbst. */
export class SoloReferee implements Referee {
  game = 1;
  wind: Wind;
  lies: Lie[] = [START];
  readonly players: Player[];
  constructor(me: { id: string; name: string }, who: Who, first: boolean) {
    this.players = [playerOf(me.id, me.name, who, true)];
    this.wind = first ? GENTLE : breeze();
  }
  again(): void { this.lies = [START]; this.wind = breeze(); this.game++; }
  next() { return this.lies[0].over ? 'done' as const : 0; }
  struck(_: number, __: Stroke, lie: Lie): void { this.lies = [lie]; }
  incoming() { return null; }
}
