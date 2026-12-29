import type * as THREE from 'three';
import { joyOf } from './joys';
import type { Joy } from './joys';
import type { Look } from './looks';
import { MovingFigure } from './motion';
import { extraAt, puttKeys, strokeAt, swingAt, swingOf } from './swings';
import type { Swing } from './swings';

type Part = 'swing' | 'putt' | 'joy';
/** So lange dauert der Übergang vom Putt in den Jubel. */
const RISE = 0.35;
const ease = (k: number) => k * k * (3 - 2 * k);

/** Eine spielende Figur mit allen Bewegungen: Schwung, Putt und Jubel. Zu sehen ist immer höchstens eine davon. */
export class Golfer {
  readonly meshes: THREE.Mesh[] = [];
  private readonly parts: Partial<Record<Part, MovingFigure>> = {};
  private readonly swinging: Swing;
  private readonly joy: Joy;
  private part: Part = 'swing';
  private at = { x: 0, y: 0, z: 0, yaw: 0 };
  /** `only`: nur diese Bewegungen bauen, zum Beispiel für die Anprobe. */
  constructor(look: Look, only: Part[] = ['swing', 'putt', 'joy']) {
    this.swinging = swingOf(look.swing); this.joy = joyOf(look.joy);
    const { first, keys, frames } = this.joy;
    if (only.includes('swing')) this.parts.swing = new MovingFigure(look, this.swinging.keys(), 17);
    if (only.includes('putt')) this.parts.putt = new MovingFigure(look, puttKeys(first()), 11);
    if (only.includes('joy') && keys) this.parts.joy = new MovingFigure(look, keys(), frames);
    this.meshes = Object.values(this.parts).map(({ mesh }) => mesh);
    this.hide();
  }
  private get now(): MovingFigure { return this.parts[this.part]!; }
  /** Wo die Figur steht, ohne Sprünge. */
  get spot(): { x: number; y: number; z: number; yaw: number } { return this.at; }
  hide(): void { for (const mesh of this.meshes) mesh.visible = false; }
  set visible(on: boolean) { this.now.mesh.visible = on; }
  private show(part: Part): void { this.part = part; this.hide(); this.now.mesh.visible = true; }
  /** Bereit für Schwung oder Putt. */
  ready(putting: boolean): void { this.show(putting ? 'putt' : 'swing'); this.move(0); }
  place(x: number, y: number, z: number, yaw: number): void { this.at = { x, y, z, yaw }; this.stand(); }
  private stand(turn = 0, lift = 0): void { const { x, y, z, yaw } = this.at, { mesh } = this.now; mesh.position.set(x, y + lift, z); mesh.rotation.y = yaw + turn; }

  /** Stelle der Bewegung von 0 bis 1. */
  move(u: number): void {
    this.now.set(u);
    if (this.part === 'swing') { const { turn, lift } = extraAt(this.swinging, u); this.stand(turn, lift); }
  }
  /** Haltung nach Sekunden seit Beginn des Schwungs. */
  swing(seconds: number): void { this.move(this.part === 'putt' ? strokeAt(seconds) : swingAt(seconds, this.swinging.end)); }
  /** Gewonnen, vor so vielen Sekunden. Erst richtet sie sich auf, dann läuft ihre Siegerpose. */
  win(seconds: number): void {
    const { joy } = this, k = Math.min(1, seconds / RISE), t = seconds - RISE, dancing = this.parts.joy && t > 0;
    if (this.part !== (dancing ? 'joy' : 'putt')) this.show(dancing ? 'joy' : 'putt');
    this.now.set(dancing ? (t / joy.seconds) % 1 : 0.5 + 0.5 * ease(k));
    this.stand(dancing ? joy.turn?.(t) : 0, joy.hop(dancing ? t : joy.keys ? 0 : seconds));
  }
}
