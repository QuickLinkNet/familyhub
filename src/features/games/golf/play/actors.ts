import * as THREE from 'three';
import { POSES, puttPose } from '../golfer/figure';
import { LOOKS } from '../golfer/looks';
import type { Look, Who } from '../golfer/looks';
import { MovingFigure } from '../golfer/motion';
import type { Key } from '../golfer/motion';
import { atTee } from '../model/course';
import type { Spot } from '../model/course';
import type { Stage } from '../world/stage';
import type { Player } from './referee';

type PoseName = keyof typeof POSES;
const BALL_GAP = 0.96;
/** Zeitpunkte im Schwung (Sekunden): ausholen, halten, treffen, ausschwingen. */
export const SWING = { up: 0.55, hold: 0.62, hit: 0.84, end: 1.3 };
/** Der Putt ist ein kurzes Pendel. */
export const STROKE = { hold: 0.5, hit: 0.72, end: 1.15 };
const SWING_KEYS = (): Key[] => [
  { at: 0, pose: { ...POSES.address(), mood: 'smile' } }, { at: 0.24, pose: POSES.back() }, { at: 0.5, pose: POSES.top() }, { at: 0.63, pose: POSES.down() },
  { at: 0.72, pose: POSES.impact() }, { at: 0.84, pose: POSES.follow() }, { at: 1, pose: POSES.finish() },
];
const PUTT_KEYS = (): Key[] => [{ at: 0, pose: puttPose(0) }, { at: 0.2, pose: puttPose(-0.17) }, { at: 0.5, pose: puttPose(0.2) }, { at: 1, pose: POSES.triumph() }];
const ease = (k: number) => k * k * (3 - 2 * k);

/** Welche Haltung gehört zu welcher Sekunde? */
export function swingAt(s: number): number {
  if (s < SWING.up) return 0.5 * ease(s / SWING.up);
  if (s < SWING.hold) return 0.5;
  if (s < SWING.hit) return 0.5 + 0.22 * ((s - SWING.hold) / (SWING.hit - SWING.hold)) ** 1.7;
  const k = Math.min(1, (s - SWING.hit) / (SWING.end - SWING.hit));
  return 0.72 + 0.28 * (1 - (1 - k) ** 2.2);
}
function strokeAt(s: number): number {
  if (s < STROKE.hold) return 0.2 * ease(s / STROKE.hold);
  if (s < STROKE.hit) return 0.2 + 0.14 * ((s - STROKE.hold) / (STROKE.hit - STROKE.hold)) ** 1.5;
  return 0.34 + 0.16 * ease(Math.min(1, (s - STROKE.hit) / (STROKE.end - STROKE.hit)));
}

/** Zuschauer neben dem Schlag: Platz rechts vor dem Ball, Drehung. Am Grün stehen sie hinter dem Loch. */
const SPOTS: [number, number, number][] = [[3.75, -4.3, -0.45], [5.0, -3.0, -0.8], [6.35, -1.9, -0.95]];
const GREEN: [number, number][] = [[2.6, 3.4], [-1.7, 4.8], [3.7, 1.9]];
/** So schaut jede Figur zu, wenn sie nicht dran ist. */
const CROWD: [Who, PoseName, PoseName][] = [['lina', 'point', 'point2'], ['jonas', 'lean', 'lean2'], ['paul', 'cheer', 'cheer2'], ['miriam', 'cheer', 'cheer2']];

/** Wer schlägt, braucht zwei Bewegungen: den großen Schwung und den Putt. */
interface Golfer { swinger: MovingFigure; putter: MovingFigure }
interface Fan { who: Who; key: string; fig: MovingFigure; y: number; hop: number; pace: number }
const keyOf = (look: Look) => look.key ?? look.name;
const fanOf = (look: Look, a: PoseName, b: PoseName) => new MovingFigure(look, [{ at: 0, pose: POSES[a]() }, { at: 1, pose: { ...POSES[b](), mood: POSES[a]().mood } }], 2);

/** Alle Figuren: wer spielt, wer zuschaut, und wo sie stehen. */
export class Actors {
  /** Alles, was hier Schatten wirft. Wächst mit, wenn eine Figur dazukommt. */
  readonly meshes: THREE.Object3D[] = [];
  private readonly golfers = new Map<string, Golfer>();
  private readonly fans: Fan[];
  private readonly stage: Stage;
  private look: Look = LOOKS.miriam;
  private ball: Spot = { x: 0, z: 0 };
  private putting = false;
  private foot = 0;
  private joy = 0;
  private won = 0;
  constructor(stage: Stage) {
    this.stage = stage;
    this.fans = CROWD.map(([who, a, b], i) => {
      return { who, key: who, fig: fanOf(LOOKS[who], a, b), y: 0, hop: a === 'cheer' ? 0.16 : 0, pace: a === 'cheer' ? 5.2 : 1.6 + i * 0.35 };
    });
    this.enter(...this.fans.map((f) => f.fig.mesh));
  }
  private enter(...meshes: THREE.Object3D[]): void { this.meshes.push(...meshes); this.stage.scene.add(...meshes); }
  /** Bewegungen einer Figur bauen. Am besten vor dem Spiel, damit beim Wechsel nichts stockt. Zuschauend trägt sie dieselben Sachen. */
  prepare({ who, look }: Player): Golfer {
    const fan = this.fans.find((f) => f.who === who)!, key = keyOf(look), [, a, b] = CROWD.find(([w]) => w === who)!;
    if (fan.key !== key) {
      const old = fan.fig.mesh, { mesh } = fan.fig = fanOf(look, a, b);
      fan.key = key; mesh.position.copy(old.position); mesh.rotation.copy(old.rotation); mesh.visible = old.visible;
      this.stage.scene.remove(old); this.meshes.splice(this.meshes.indexOf(old), 1); old.geometry.dispose(); (old.material as THREE.Material).dispose();
      this.enter(mesh);
    }
    return this.golfer(look);
  }
  private golfer(look: Look): Golfer {
    const key = keyOf(look);
    let golfer = this.golfers.get(key);
    if (!golfer) {
      golfer = { swinger: new MovingFigure(look, SWING_KEYS(), 17), putter: new MovingFigure(look, PUTT_KEYS(), 11) };
      this.golfers.set(key, golfer);
      this.enter(golfer.swinger.mesh, golfer.putter.mesh);
      golfer.swinger.mesh.visible = golfer.putter.mesh.visible = false;
    }
    return golfer;
  }
  private get now(): Golfer { return this.golfers.get(keyOf(this.look))!; }

  /** Alle ziehen an einen neuen Ort um. `aim` ist die Blickrichtung, `goal` das Loch, sobald es nah genug zum Zuschauen ist. */
  gather(player: Player, ball: Spot, aim: number, putting: boolean, goal: Spot | null): void {
    const { who } = player, { fields } = this.stage, here = fields.height(ball.x, ball.z);
    this.prepare(player);
    this.look = player.look; this.ball = ball; this.putting = putting; this.won = 0;
    this.show(putting);
    this.pose(0);
    for (const f of this.fans) if (f.who === who) f.fig.mesh.visible = false;
    this.fans.filter((f) => f.who !== who).forEach((c, i) => {
      const [side, front, turn] = SPOTS[i], yaw = goal ? aim : aim - 0.084, start = atTee(ball), s = Math.sin(yaw), k = Math.cos(yaw);
      const [right, ahead] = goal ? GREEN[i] : [side + (start ? 0 : 0.8), -front + (start ? 0 : 2.4)], from = goal ?? ball, x = from.x + k * right + s * ahead, z = from.z + s * right - k * ahead, y = fields.height(x, z);
      c.y = y;
      c.fig.mesh.position.set(x, y, z);
      c.fig.mesh.rotation.y = goal ? Math.atan2(ball.x - x, ball.z - z) : turn - yaw;
      c.fig.mesh.visible = Math.abs(y - here) < (goal ? 3 : 1.7) && y > 0.3 && fields.ground(x, z) !== 'bunker' && fields.crown(x, z) === 0;
    });
    this.face(aim);
  }
  private show(putting: boolean): void {
    for (const [key, { swinger, putter }] of this.golfers) { const here = key === keyOf(this.look); swinger.mesh.visible = here && !putting; putter.mesh.visible = here && putting; }
  }
  /** Spieler neben den Ball stellen, ausgerichtet auf die Schlagrichtung. */
  face(aim: number): void {
    const gap = BALL_GAP * this.look.size, x = this.ball.x - gap * Math.cos(aim), z = this.ball.z - gap * Math.sin(aim);
    this.foot = this.stage.fields.height(x, z);
    for (const { mesh } of Object.values(this.now) as MovingFigure[]) { mesh.position.set(x, this.foot, z); mesh.rotation.y = Math.PI / 2 - aim; }
  }
  /** Haltung nach Sekunden seit Beginn des Schwungs. */
  swing(seconds: number): void { this.pose(this.putting ? strokeAt(seconds) : swingAt(seconds)); }
  /** Ruhiges Wippen beim Zielen. */
  wait(t: number): void { this.pose(0.012 + 0.012 * Math.sin(t * 2.2)); }
  pose(u: number): void { (this.putting ? this.now.putter : this.now.swinger).set(u); }
  cheer(): void { this.joy = 1; }
  /** Wo die Hauptfigur steht. */
  get spot(): THREE.Vector3 { const { x, z } = this.now.putter.mesh.position; return new THREE.Vector3(x, this.foot, z); }
  /** Der Ball ist drin: Arme hoch und hüpfen. Wer von weit weg getroffen hat, jubelt gleich neben dem Loch. */
  triumph(hole: Spot): void {
    const { rotation, position } = this.now.putter.mesh, aim = Math.PI / 2 - rotation.y;
    if (Math.hypot(position.x - hole.x, position.z - hole.z) > 16) { this.ball = { x: hole.x - Math.sin(aim) * 1.6, z: hole.z + Math.cos(aim) * 1.6 }; this.face(aim); }
    this.show(true); this.putting = true; this.won = 0.001; this.cheer();
  }
  /** Für die Wiederholung macht die Hauptfigur das Bild frei. */
  away(on: boolean): void { this.now.putter.mesh.visible = !on; }
  tick(t: number, dt: number): void {
    this.joy = Math.max(0, this.joy - dt * 0.4);
    if (this.won) {
      this.won += dt;
      this.now.putter.set(0.5 + 0.5 * ease(Math.min(1, this.won / 0.35)));
      this.now.putter.mesh.position.y = this.foot + Math.abs(Math.sin(this.won * 6.5)) * 0.38 * Math.max(0.15, 1 - this.won * 0.3);
      if (this.won < 4) this.joy = Math.max(this.joy, 0.7);
    }
    for (const { fig, y, hop, pace } of this.fans) {
      const k = 0.5 + 0.5 * Math.sin(t * pace + y * 7 + fig.mesh.position.x), h = Math.max(hop, this.joy * 0.22);
      fig.set(k);
      fig.mesh.position.y = y + Math.abs(Math.sin(t * Math.max(pace, this.joy * 6) * 0.9 + fig.mesh.position.x)) * h;
    }
  }
}
