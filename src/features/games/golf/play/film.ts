import * as THREE from 'three';
import type { Spot } from '../model/course';
import { along, RATE } from '../model/flight';
import type { Flight } from '../model/flight';
import type { Stage } from '../world/stage';
import { Director } from './director';
import { tall, Views, wide } from './views';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/** Führt die Kamera durch einen Schlag: zielen, schwingen, hinterherfliegen, landen, jubeln. */
export class Film {
  private readonly stage: Stage;
  private readonly views: Views;
  private readonly director: Director;
  private readonly spot = V();
  private readonly focus = V();
  private aim = 0;
  private putting = false;
  private flight!: Flight;
  /** Ab wann (Sekunden) und von wo die Kamera einem Abpraller zusieht. */
  private knock: { since: number; spot: THREE.Vector3 } | null = null;
  constructor(stage: Stage) { this.stage = stage; this.views = new Views(stage); this.director = new Director(stage, stage.trees); }

  /** Harter Schnitt hinter den nächsten Ball. Liefert den Standort zurück. */
  stand(ball: Spot, aim: number, putting: boolean): THREE.Vector3 {
    this.aim = aim; this.putting = putting;
    this.views.stand(ball, aim, putting);
    const { from, at, fov } = this.views.address(aim);
    this.director.cut(from, at, fov);
    return from;
  }
  address(aim: number, dt: number): void {
    this.aim = aim;
    const { from, at, fov } = this.views.address(aim);
    this.director.glide(from, at, fov, dt, 0.45, 0.4);
  }
  /** Während des Schwungs langsam näher heran. `k` läuft von 0 bis 1. */
  swing(k: number, dt: number): void {
    const { from, at, fov } = this.views.address(this.aim);
    this.director.glide(from.lerp(at, (this.putting ? 0.05 : 0.018) * k), at, fov - 3 * k, dt, 0.3);
  }
  /** Kurze Schläge und Putts zeigt die Kamera aus der Nähe, ohne dem Ball nachzufliegen. */
  get short(): boolean { return this.putting || this.flight.carry < 45; }

  /** Platz für die Landung suchen, solange der Ball noch am Schläger ist. */
  plan(f: Flight, from: Spot): void {
    this.flight = f; this.knock = this.watch(f, from);
    const l = f.path[f.land], { height, hole } = this.stage.fields, { x, z } = hole.pin, pin = V(x, height(x, z), z), left = Math.hypot(f.rest.x - x, f.rest.z - z);
    if (this.short) {
      const far = Math.hypot(f.rest.x - from.x, f.rest.z - from.z), start = this.views.address(this.aim).from, to = V(f.rest.x - from.x, 0, f.rest.z - from.z).multiplyScalar(Math.max(0, far - 5) / Math.max(1, far));
      this.spot.copy(start).add(to); this.spot.y = Math.max(start.y * 0.72 + f.rest.y * 0.28, height(this.spot.x, this.spot.z) + 2);
      this.focus.set(f.rest.x, f.rest.y, f.rest.z).lerp(pin, left < 6 ? 0.5 : 0.2);
      return;
    }
    const dir = V(l[0] - from.x, 0, l[2] - from.z).normalize();
    this.spot.copy(this.director.spot(V(...l).lerp(V(f.rest.x, f.rest.y, f.rest.z), 0.6), dir, hole.pin));
    // Liegt der Ball am Ende nah am Loch, kommt die Fahne mit ins Bild
    this.focus.copy(pin).setY(pin.y + 1.4).lerp(V(l[0], l[1] + 0.6, l[2]), 1 - Math.max(0, 1 - left / 26) * 0.42);
  }
  /** Prallt der Ball gegen Mühle oder Ballon, bleibt die Kamera davor stehen und sieht ihm nach. */
  private watch(f: Flight, from: Spot): Film['knock'] {
    const at = f.bounces.find(({ ground }) => ground === 'mover')?.at;
    if (at === undefined) return null;
    const [x, y, z] = f.path[Math.min(at, f.path.length - 1)], back = V(from.x - x, 0, from.z - z), far = back.length();
    const spot = V(x, 0, z).add(back.setLength(Math.min(18, far * 0.6)));
    return { since: at / RATE - 0.12, spot: spot.setY(Math.max(y - 5, this.stage.fields.height(spot.x, spot.z) + 4)) };
  }
  /** Ein Einschlag: `force` von 0 bis 1. */
  shake(force: number): void { this.director.shake(force); }
  punch(): void { this.director.punch(7); }
  /** Gleich fällt der Ball, oder er rollt haarscharf vorbei: näher heran ans Loch. */
  private close(p: THREE.Vector3, dt: number): void {
    const { hole, height } = this.stage.fields, { x, z } = hole.pin, cup = V(x, height(x, z), z), away = this.spot.clone().sub(cup).setY(0);
    // Beim Putten noch vor die Figur, sonst steht sie im Bild
    const from = cup.clone().add(away.setLength(this.putting ? 3.1 : Math.min(7, Math.max(4, away.length()))));
    from.y = cup.y + (this.putting ? 1.7 : 2.1);
    this.director.glide(from, cup.lerp(p, 0.4), wide(34, 10), dt, 0.75, 0.3);
  }
  /** Wiederholung: tief hinter dem Loch, der Ball kommt auf die Kamera zu. */
  encore(p: THREE.Vector3, dt: number, cut: boolean): void {
    const { path, rest } = this.flight, [x, , z] = path[Math.max(0, path.length - 24)], { height } = this.stage.fields, cup = V(rest.x, height(rest.x, rest.z), rest.z);
    const way = V(rest.x - x, 0, rest.z - z).normalize(), from = cup.clone().addScaledVector(way, 5.2).add(V(-way.z, 0, way.x).multiplyScalar(1.7));
    from.y = Math.max(cup.y, height(from.x, from.z)) + 1.7;
    const at = cup.clone().setY(cup.y + 0.3).lerp(p, 0.55);
    if (cut) this.director.cut(from, at, wide(46, 12)); else this.director.glide(from, at, wide(p.distanceTo(cup) < 4 ? 34 : 46, 12), dt, 0.6, 0.18);
  }
  /** Dem Ball folgen. `s` sind Sekunden auf der Flugbahn, `tense`: gerade wird es am Loch spannend. */
  follow(p: THREE.Vector3, s: number, dt: number, tense: boolean): void {
    const f = this.flight;
    if (tense) { this.close(p, dt); return; }
    if (!this.short) { this.chase(p, s, f.land / RATE, dt); return; }
    const part = Math.min(1, s / Math.max(0.5, (f.path.length - 1) / RATE)), { from, fov } = this.views.address(this.aim);
    this.director.glide(from.lerp(this.spot, part * part * (3 - 2 * part)), p.clone().lerp(this.focus, 0.35 + part * 0.35), fov - 3, dt, 0.7, 0.35);
  }
  /** Erst hinter dem Ball her, dann ruhig neben den Landeplatz. */
  private chase(p: THREE.Vector3, s: number, air: number, dt: number): void {
    if (this.knock && s >= this.knock.since) { this.director.glide(this.knock.spot, p.clone(), 50, dt, 0.8, 0.22); return; }
    const { path } = this.flight, part = Math.min(1, s / Math.max(0.6, air)), dir = V(), ahead = V();
    along(path, s + 0.12, ahead); along(path, Math.max(0, s - 0.05), dir);
    dir.subVectors(ahead, dir).setY(0);
    if (dir.lengthSq() < 1e-4) dir.set(0, 0, -1);
    dir.normalize();
    if (part < 0.56) this.director.glide(V(p.x - dir.x * 10 + 1.5, p.y + 2.6 - part * 2, p.z - dir.z * 10), V(p.x + dir.x * 14, p.y - 1 - part * 9, p.z + dir.z * 14), 52, dt, 0.34, 0.26);
    else this.director.glide(this.spot, this.focus.clone().lerp(V(p.x, Math.min(p.y, this.focus.y + 3), p.z), s < air ? 0 : 0.5), s < air ? 46 : wide(36), dt, 1.1, s < air ? 0.7 : 0.55);
  }
  /** Der Ball liegt: ruhig darauf zeigen. */
  rest(dt: number): void {
    const { rest, holed } = this.flight, p = V(rest.x, rest.y, rest.z);
    if (this.short) this.director.glide(this.spot, p.lerp(this.focus, 0.4), wide(holed ? 44 : 41, 18), dt, 1, 0.6);
    else this.director.glide(this.spot.clone().lerp(p, 0.3), V(p.x, p.y + 0.3, p.z).lerp(this.focus, tall() ? 0.22 : 0.35), wide(34), dt, 1.4, 0.7);
  }
  /** Jubel von vorn, auf Wunsch mit hartem Schnitt. */
  triumph(golfer: THREE.Vector3, dt: number, cut = false): void {
    const { from, at, fov } = this.views.triumph(golfer, this.aim);
    if (cut) this.director.cut(from, at, fov);
    else this.director.glide(from, at, fov, dt, 0.9, 0.6);
  }
}
