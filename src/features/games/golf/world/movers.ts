import * as THREE from 'three';
import type { Trunk } from '../model/forest';
import { balloonAt, MILL, periodOf, sailAngle } from '../model/movers';
import type { Mover } from '../model/movers';
import type { Fields } from './fields';
import { evenings } from './mood';
import { balloon, windmill } from './props';

interface Part { mover: Mover; show: (time: number) => void; /** So viele Sekunden hinkt das Bild der Uhr noch hinterher. */ lag: number }

/**
 * Bewegte Hindernisse im Bild. Alle hängen an einer Uhr. Kommt ein Schlag von einem anderen Gerät, springt sie auf
 * dessen Zeit, und jedes Hindernis gleitet auf dem kürzesten Weg dorthin.
 */
export class Movers {
  readonly group = new THREE.Group();
  readonly trunks: Trunk[] = [];
  time = 0;
  private readonly parts: Part[];
  constructor({ hole, height }: Fields) {
    this.parts = hole.movers.map((mover) => ({ mover, lag: 0, show: mover.kind === 'mill' ? this.mill(mover, height) : this.balloon(mover) }));
    this.tick(0);
  }
  private mill(m: Extract<Mover, { kind: 'mill' }>, height: Fields['height']): (time: number) => void {
    const { group, sails } = windmill();
    group.position.set(m.x, m.y, m.z); group.scale.setScalar(m.scale); group.rotation.y = m.turn;
    if (import.meta.env.DEV && Math.abs(height(m.x, m.z) - m.y) > 1.5) console.warn('Die Mühle schwebt oder steckt im Boden', height(m.x, m.z));
    sails.castShadow = false;
    this.group.add(group);
    this.trunks.push([m.x, m.z, MILL.foot * m.scale]);
    return (time) => { sails.rotation.z = sailAngle(m, time); };
  }
  private balloon(m: Extract<Mover, { kind: 'balloon' }>): (time: number) => void {
    const glow = { value: 0 }, mesh = balloon(...m.tones, glow);
    mesh.scale.setScalar(m.scale); mesh.castShadow = false;
    this.group.add(mesh);
    return (time) => { mesh.position.set(...balloonAt(m, time)); glow.value = evenings.value ** 2 * (0.6 + 0.4 * Math.sin(time * 0.7)); };
  }
  tick(dt: number): void {
    this.time += dt;
    for (const p of this.parts) { p.lag *= Math.exp(-dt * 6); p.show(this.time + p.lag); }
  }
  /** Die Uhr stellen, ohne dass etwas springt. */
  to(time: number): void {
    for (const p of this.parts) { const period = periodOf(p.mover), off = this.time + p.lag - time; p.lag = off - Math.round(off / period) * period; }
    this.time = time;
  }
}
