import * as THREE from 'three';
import { smooth } from '../model/noise';
import type { Spot } from '../model/course';
import type { Stage } from '../world/stage';

export interface View { from: THREE.Vector3; at: THREE.Vector3; fov: number }
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/** Im Hochformat ist das Bild schmal: etwas weiter aufziehen, damit alles hineinpasst. */
export const tall = () => innerWidth < innerHeight;
export const wide = (fov: number, more = 16) => (tall() ? fov + more : fov);

/** Kamerastandorte beim Zielen: hinter dem Ball, mit freiem Blick, am Abschlag wie auf dem Grün. */
export class Views {
  private readonly ball = V();
  private first = 0;
  private putting = false;
  private back = 1;
  private lift = 0;
  private readonly stage: Stage;
  constructor(stage: Stage) { this.stage = stage; }
  private get pin(): Spot { return this.stage.fields.hole.pin; }

  /** Neuer Standort. Sucht einmal einen Platz mit freiem Blick. Einzelne Bäume, die trotzdem stören, blendet die Welt aus. */
  stand(ball: Spot, aim: number, putting: boolean): void {
    this.ball.set(ball.x, this.stage.fields.height(ball.x, ball.z), ball.z);
    this.first = aim; this.putting = putting; this.back = 1; this.lift = 0;
    if (putting) return;
    let best = -1e9;
    for (const back of [1, 0.8, 0.62]) for (const lift of [0, 1.2, 2.6, 4.2]) {
      this.back = back; this.lift = lift;
      const { from } = this.address(aim), score = this.free(from) * 10 + Math.min(1, this.sight(from)) * 5 - (1 - back) * 8 - lift;
      if (score > best) { best = score; this.choice = [back, lift]; }
    }
    ;[this.back, this.lift] = this.choice;
  }
  private choice: [number, number] = [1, 0];
  /** Sieht man von hier das Loch? Höhe der Sichtlinie über dem Boden, begrenzt auf nahe Fahnen. */
  private sight(p: THREE.Vector3): number {
    const { height } = this.stage.fields, far = Math.hypot(this.pin.x - p.x, this.pin.z - p.z), y = height(this.pin.x, this.pin.z) + 0.5;
    let over = 1;
    if (far < 60) for (let i = 2; i < 20; i++) { const t = i / 20; over = Math.min(over, p.y + (y - p.y) * t - height(p.x + (this.pin.x - p.x) * t, p.z + (this.pin.z - p.z) * t)); }
    return Math.max(-2, over);
  }
  private free(p: THREE.Vector3): number {
    const { ball, stage } = this;
    let free = 1;
    for (const [x, z, r] of stage.trees) {
      const dx = ball.x - p.x, dz = ball.z - p.z, t = Math.min(1, Math.max(0, ((x - p.x) * dx + (z - p.z) * dz) / (dx * dx + dz * dz)));
      free = Math.min(free, (Math.hypot(p.x + dx * t - x, p.z + dz * t - z) - r - 0.6) / 1.5);
    }
    for (let i = 1; i < 12; i++) { const t = i / 12, over = p.y + (ball.y + 0.4 - p.y) * t - stage.fields.height(p.x + (ball.x - p.x) * t, p.z + (ball.z - p.z) * t); free = Math.min(free, over / 0.5); }
    return Math.max(-2, free);
  }

  /** Blick beim Zielen, dreht sich mit der Schlagrichtung mit. */
  address(aim: number): View { return this.putting ? this.green() : this.fairway(aim); }
  private fairway(aim: number): View {
    const slim = Math.min(1, innerWidth / innerHeight / 0.75), up = V(0, 1, 0), turn = -(this.first - 0.084 + (aim - this.first) * 0.86);
    const [from, at, fov] = tall() ? [V(0.35, 4.6, 8.8), V(2, -9.6, -60), 58 + (1 - slim) * 14] : [V(1.35, 3.55, 7.6), V(5.4, -2.4, -60), 44];
    from.z *= this.back; from.y = from.y * (0.4 + 0.6 * this.back) + this.lift;
    return { from: from.applyAxisAngle(up, turn).add(this.ball), at: at.applyAxisAngle(up, turn).add(this.ball), fov };
  }
  /** Jubel von vorn: Figur links im Bild, rechts bleibt Platz für die Ergebniskarte (im Hochformat darunter). */
  triumph(golfer: THREE.Vector3, aim: number): View {
    const right = V(Math.cos(aim), 0, Math.sin(aim)), ahead = V(Math.sin(aim), 0, -Math.cos(aim)), from = golfer.clone().addScaledVector(right, tall() ? 8.8 : 6.2).addScaledVector(ahead, 1.6), at = golfer.clone();
    from.y = Math.max(golfer.y, this.stage.fields.height(from.x, from.z)) + 2;
    if (tall()) at.y -= 0.35;
    else { at.addScaledVector(ahead, 1.5); at.y += 1.15; }
    return { from, at, fov: tall() ? 52 : 40 };
  }
  private green(): View {
    const { ball } = this, dir = V(this.pin.x - ball.x, 0, this.pin.z - ball.z), far = dir.length(), right = V(-dir.z, 0, dir.x).normalize(), { height } = this.stage.fields;
    dir.normalize();
    const near = 1 - smooth(1, 4, far), from = ball.clone().addScaledVector(dir, -(5.2 + far * 0.16)).addScaledVector(right, 1.5 + near * 0.5), at = ball.clone().addScaledVector(dir, Math.max(0.8, far * 0.62));
    from.y = Math.max(ball.y, height(from.x, from.z)) + 2.9 + far * 0.13;
    at.y = height(at.x, at.z) - 0.2;
    return { from, at, fov: wide(44, 18) };
  }
}
