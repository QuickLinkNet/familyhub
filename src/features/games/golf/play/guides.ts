import * as THREE from 'three';
import { Marker } from '../fx/marker';
import { Ribbon } from '../fx/ribbon';
import { Tags } from '../hud/tags';
import type { Spot } from '../model/course';
import { mix, smooth } from '../model/noise';
import type { Stage } from '../world/stage';
import type { Aiming } from '../model/aiming';
import type { Advice } from '../model/caddie';
import type { Point } from '../model/flight';
import { TRICKS } from '../model/boost';
import { meters } from '../model/round';

/** Näher als so an der Fahne steht am Ziel, wie weit daneben gezielt ist. */
const BESIDE = 45;

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lift = (up: number) => ([x, y, z]: Point): Point => [x, y + up, z];

/** Alles, was beim Zielen hilft: Flugbogen, Rolllinie, Zielring und die Schilder in der Welt. */
export class Guides {
  private readonly arc = new Ribbon(72, { color: '#ffc21a', core: '#ffe36b', width: 24, taper: 'ends' });
  private readonly roll = new Ribbon(40, { color: '#ffffff', core: '#ffffff', width: 11, dash: 2.6, opacity: 0.95 });
  private readonly ring: Marker;
  private readonly end: Marker;
  private readonly tags: Tags;
  private readonly stage: Stage;
  constructor(stage: Stage, root: HTMLElement) {
    this.stage = stage; this.tags = new Tags(root);
    this.ring = new Marker(stage.fields, '#ffcf2e'); this.end = new Marker(stage.fields, '#ffffff', false);
    stage.scene.add(this.arc.mesh, this.roll.mesh, this.ring.mesh, this.end.mesh);
  }
  private get pin(): Spot { return this.stage.fields.hole.pin; }
  /** Fahne je nach Entfernung: von weitem groß genug zum Sehen, am Grün so groß wie in echt. */
  flagSize(from: Spot): number { return mix(0.5, 1.5, smooth(15, 150, Math.hypot(from.x - this.pin.x, from.z - this.pin.z))); }

  show(a: Aiming, advice: Advice, tap: (p: Spot) => void): void {
    const { flight, target, from } = a, { height } = this.stage.fields, { rest } = flight, away = Math.hypot(from.x - this.pin.x, from.z - this.pin.z), putting = a.mode === 'putt';
    const bad = putting ? a.helped && !flight.holed : rest.ground === 'water' || !!flight.tree || !!flight.hit;
    this.arc.setPath(putting ? flight.path.map(lift(0.06)) : flight.path.slice(0, flight.land + 1));
    this.roll.setPath(putting ? [] : flight.path.slice(flight.land).map(lift(0.12)));
    this.ring.color = bad ? '#ff5d6c' : '#ffcf2e';
    if (putting) this.ring.set(this.pin.x, this.pin.z, 0.85); else this.ring.set(target.x, target.z, Math.min(5.5, 1 + flight.carry * 0.045));
    this.end.set(rest.x, rest.z, putting ? 0.3 : Math.min(1.5, 0.5 + flight.carry * 0.012));
    this.tags.set('goal', putting ? null : { at: V(target.x, Math.max(0, height(target.x, target.z)) + 1 + Math.min(2.4, flight.carry * 0.03), target.z), text: `${Math.round(flight.carry)} m`, sub: flight.hit ? 'gegen die Mühle' : flight.tree ? 'in den Baum' : bad ? 'ins Wasser' : a.helped ? undefined : this.beside(from, target), tone: bad ? 'bad' : 'goal' });
    for (const [id, p, text] of [['safe', advice.safe, 'Sicher'], ['bold', advice.bold, 'Mutig']] as const) {
      const alone = !advice.safe || !advice.bold, near = p && Math.hypot(p.x - target.x, p.z - target.z) < Math.min(16, away * 0.12);
      this.tags.set(id, putting || !p || alone || near ? null : { at: V(p.x, height(p.x, p.z) + 2.5, p.z), text, sub: id === 'bold' && advice.boost ? `mit ${TRICKS[advice.boost].name}` : undefined, tone: 'light', tap: () => tap(p) });
    }
    this.tags.set('flag', { at: V(this.pin.x, height(this.pin.x, this.pin.z) + 7.4 * this.flagSize(from) + (putting ? 0.2 : 1.4), this.pin.z), text: meters(away), sub: putting && !a.helped ? this.climb(from) : undefined, tone: 'flag' });
  }
  /** Ohne Zielhilfe zählt, wie weit man neben die Fahne hält: „5 m links“ */
  private beside(from: Spot, target: Spot): string | undefined {
    const { pin } = this, far = Math.hypot(pin.x - from.x, pin.z - from.z), dx = target.x - pin.x, dz = target.z - pin.z, side = (dx * (from.z - pin.z) - dz * (from.x - pin.x)) / far;
    return Math.hypot(dx, dz) > BESIDE || Math.abs(side) < 0.5 ? undefined : `${Math.round(Math.abs(side))} m ${side > 0 ? 'rechts' : 'links'}`;
  }
  /** Höhenunterschied bis zum Loch */
  private climb(from: Spot): string {
    const { height } = this.stage.fields, up = Math.round((height(this.pin.x, this.pin.z) - height(from.x, from.z)) * 100);
    return Math.abs(up) < 3 ? 'fast eben' : `${Math.abs(up)} cm ${up > 0 ? 'bergauf' : 'bergab'}`;
  }
  /** `arc`: Im Flug weicht der Bogen dem Ballschweif, die Landestelle bleibt zu sehen. */
  fade(v: number, arc = v): void { this.arc.opacity = arc; this.ring.opacity = this.roll.opacity = this.end.opacity = v; }
  tick(camera: THREE.PerspectiveCamera): void {
    this.arc.face(camera, innerHeight); this.roll.face(camera, innerHeight);
    this.tags.place(camera);
  }
}
