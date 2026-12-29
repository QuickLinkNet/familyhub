import * as THREE from 'three';
import type { PetId } from '../golfer/looks';
import { MovingPet } from '../golfer/movingPet';
import type { Feeling } from '../golfer/movingPet';
import type { Spot } from '../model/course';
import type { Stage } from '../world/stage';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/** Plätze neben dem Ball, [rechts, vorn] in Metern: der erste freie gilt. */
const BESIDE: [number, number][] = [[1.85, 2.7], [2.2, 0.7], [1.5, 3], [-2.6, 1.4]];
const GREENSIDE: [number, number][] = [[1.75, 0.5], [2, -0.4], [-2.1, 1.3]];
/** Weiter weg läuft es nicht, dann kommt es von der Seite ins Bild. */
const WALK = 9, PACE = 5.2;

/** Das Caddie-Tierchen: läuft zum Ball, schaut dem Schlag zu, flitzt hinterher und freut sich oder leidet mit. */
export class Companion {
  private readonly pets = new Map<PetId, MovingPet>();
  private pet: MovingPet | null = null;
  private readonly from = V();
  private readonly to = V();
  /** Sekunden unterwegs und wie lange der Weg dauert. */
  private gone = 0;
  private takes = 0;
  /** Gefühl nach dem Weg. `for`: so viele Sekunden, danach wieder ruhig. */
  private mood: { feeling: Feeling; for: number } = { feeling: 'calm', for: 0 };
  /** Wohin es schaut, wenn es steht. Ohne Ziel in die Kamera. */
  private gaze: Spot | null = null;
  private readonly stage: Stage;
  private readonly enter: (mesh: THREE.Object3D) => void;
  constructor(stage: Stage, enter: (mesh: THREE.Object3D) => void) { this.stage = stage; this.enter = enter; }

  prepare(id: PetId): MovingPet {
    let pet = this.pets.get(id);
    if (!pet) { this.pets.set(id, pet = new MovingPet(id)); pet.mesh.visible = false; this.enter(pet.mesh); }
    return pet;
  }
  /** Knapp über dem Kopf: hier sitzt die Sprechblase. `null`, wenn es gerade nicht da ist. */
  get head(): THREE.Vector3 | null { return this.pet?.mesh.visible ? this.pet.mesh.position.clone().add(V(0, 1.24, 0)) : null; }
  /** Es ist angekommen. */
  get settled(): boolean { return this.gone >= this.takes; }
  private bed({ x, z }: Spot): number { return this.stage.fields.height(x, z); }

  /** Neuer Schlag: von hinten angelaufen kommen und sich neben den Ball stellen. */
  join(id: PetId, ball: Spot, aim: number, putting: boolean): void {
    const next = this.prepare(id), s = Math.sin(aim), c = Math.cos(aim), here = this.bed(ball), { fields } = this.stage;
    if (this.pet && this.pet !== next) this.pet.mesh.visible = false;
    this.pet = next;
    const at = ([right, ahead]: [number, number]) => ({ x: ball.x + c * right + s * ahead, z: ball.z + s * right - c * ahead });
    const spot = (putting ? GREENSIDE : BESIDE).map(at).find((p) => Math.abs(this.bed(p) - here) < 1.2 && this.bed(p) > 0.25 && fields.crown(p.x, p.z) === 0 && Math.hypot(p.x - fields.hole.pin.x, p.z - fields.hole.pin.z) > 1);
    // Nach dem Umschnitt immer von hinten, egal wo es eben noch stand
    next.mesh.visible = false;
    if (spot) this.go(at([2.6, -4.5]), spot, 'calm', null);
  }
  /** Ab jetzt diesem Punkt nachschauen. Er darf sich bewegen. */
  watch(target: Spot | null): void { this.gaze = target; }
  feel(feeling: Feeling, seconds = 99): void { this.mood = { feeling, for: seconds }; }

  /** Der Ball liegt. Das Tierchen flitzt hin und stellt sich so, dass weder Ball noch Fahne verdeckt sind. */
  land(rest: Spot, feeling: Feeling): void {
    const { pet, stage: { camera, fields: { hole: { pin } } } } = this;
    if (!pet) return;
    const d = V(rest.x - camera.position.x, 0, rest.z - camera.position.z).normalize(), right = V(-d.z, 0, d.x);
    const side = (pin.x - rest.x) * right.x + (pin.z - rest.z) * right.z > 0 ? -1 : 1, at = (across: number, deep: number) => ({ x: rest.x + right.x * side * across + d.x * deep, z: rest.z + right.z * side * across + d.z * deep });
    this.go(at(5.5, 1), at(1.5, 0.7), feeling, null);
  }
  /** Neben der jubelnden Figur mittanzen. */
  celebrate({ x, z }: Spot, aim: number): void {
    if (!this.pet) return;
    const ahead = V(Math.sin(aim), 0, -Math.cos(aim)), right = V(Math.cos(aim), 0, Math.sin(aim)), at = (front: number, across: number) => ({ x: x + ahead.x * front + right.x * across, z: z + ahead.z * front + right.z * across });
    this.go(at(5, 0.6), at(1.5, 0.5), 'joy', null);
  }
  hide(on: boolean): void { if (this.pet) this.pet.mesh.visible = !on; }

  private go(aside: Spot, to: Spot, feeling: Feeling, gaze: Spot | null): void {
    const { mesh } = this.pet!, { x, z } = mesh.position, near = mesh.visible && this.takes > 0 && Math.hypot(x - to.x, z - to.z) < WALK, from = near ? { x, z } : aside;
    this.from.set(from.x, 0, from.z); this.to.set(to.x, 0, to.z);
    this.gone = 0; this.takes = Math.max(0.35, Math.hypot(from.x - to.x, from.z - to.z) / PACE);
    this.gaze = gaze; mesh.visible = true; mesh.position.x = from.x; mesh.position.z = from.z;
    this.feel(feeling);
  }

  tick(t: number, dt: number): void {
    const { pet, from, to, mood } = this;
    if (!pet?.mesh.visible) return;
    const { mesh } = pet, k = Math.min(1, (this.gone += dt) / this.takes), smooth = k * (2 - k), walking = k < 1;
    mesh.position.x = from.x + (to.x - from.x) * smooth; mesh.position.z = from.z + (to.z - from.z) * smooth;
    if (!walking && (mood.for -= dt) < 0) mood.feeling = 'calm';
    pet.walking = walking; pet.feeling = mood.feeling;
    const ground = this.bed(mesh.position), look = walking ? to : this.gaze ?? this.stage.camera.position;
    pet.swimming = ground < -0.12;
    const turn = Math.atan2(look.x - mesh.position.x, look.z - mesh.position.z) - mesh.rotation.y;
    mesh.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * 9));
    pet.tick(t, dt, ground);
  }
}
