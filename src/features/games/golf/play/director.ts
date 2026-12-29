import * as THREE from 'three';
import type { Stage } from '../world/stage';

const V = () => new THREE.Vector3();

/** Gedämpftes Nachführen: ruckfrei und unabhängig von der Bildrate. */
class Damped {
  readonly now = V();
  private readonly speed = V();
  jump(p: THREE.Vector3): void { this.now.copy(p); this.speed.set(0, 0, 0); }
  to(goal: THREE.Vector3, time: number, dt: number): void {
    const w = 2 / Math.max(0.0001, time), x = w * dt, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x ** 3);
    for (const k of ['x', 'y', 'z'] as const) {
      const change = this.now[k] - goal[k], t = (this.speed[k] + w * change) * dt;
      this.speed[k] = (this.speed[k] - w * t) * e;
      this.now[k] = goal[k] + (change + t) * e;
    }
  }
}

/** Kameraführung: eine Stelle entscheidet, wo die Kamera steht und wohin sie schaut. */
export class Director {
  private readonly place = new Damped();
  private readonly look = new Damped();
  private fov = 44;
  private readonly stage: Stage;
  private readonly trees: [number, number, number][];
  constructor(stage: Stage, trees: [number, number, number][]) { this.stage = stage; this.trees = trees; }
  cut(from: THREE.Vector3, at: THREE.Vector3, fov: number): void { this.place.jump(from); this.look.jump(at); this.fov = fov; this.apply(); }
  glide(from: THREE.Vector3, at: THREE.Vector3, fov: number, dt: number, slow = 0.35, slowLook = slow * 0.6): void {
    this.place.to(from, slow, dt); this.look.to(at, slowLook, dt);
    this.fov += (fov - this.fov) * (1 - Math.exp(-dt * 4));
    const { now } = this.place, floor = Math.max(0, this.stage.fields.height(now.x, now.z)) + 1.6;
    if (now.y < floor) now.y = floor;
    this.apply();
  }
  private apply(): void { this.stage.look(this.place.now, this.look.now, this.fov); }

  /**
   * Freien Platz für die Landung suchen. Die Kamera bleibt immer auf der Seite, aus der der Ball kommt,
   * damit sich das Bild nie umdreht. Weder Baum noch Fahnenstange stehen zwischen ihr und dem Ball.
   */
  spot(goal: THREE.Vector3, dir: THREE.Vector3, pin: { x: number; z: number }): THREE.Vector3 {
    let best = V(), score = -1e9;
    for (const side of [0.12, -0.12, 0.35, -0.35, 0.6, -0.6, 0.9, -0.9]) for (const far of [20, 25]) for (const high of [7.5, 11]) {
      const s = Math.sin(side), c = -Math.cos(side), p = V().set(goal.x + (dir.x * c - dir.z * s) * far, 0, goal.z + (dir.z * c + dir.x * s) * far);
      p.y = Math.max(Math.max(0, this.stage.fields.height(p.x, p.z)) + 2.6, goal.y + high);
      let free = 9;
      for (const [x, z, r] of [...this.trees, [pin.x, pin.z, -1.6] as const]) {
        const dx = goal.x - p.x, dz = goal.z - p.z, t = Math.min(1, Math.max(0, ((x - p.x) * dx + (z - p.z) * dz) / (dx * dx + dz * dz)));
        // Hoch genug darüber hinweg zählt als frei; hinter dem Ball darf die Fahne stehen
        if (t > 0.97 || (r > 0 && p.y + (goal.y - p.y) * t > goal.y + r * 3.2)) continue;
        free = Math.min(free, Math.hypot(p.x + dx * t - x, p.z + dz * t - z) - Math.abs(r));
      }
      const v = Math.min(free, 2) * 6 - Math.abs(side) * 2 - Math.abs(far - 25) * 0.2 - (high - 7.5) * 0.4;
      if (v > score) { score = v; best = p; }
    }
    return best;
  }
}
