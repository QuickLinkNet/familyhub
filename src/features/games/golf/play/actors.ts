import * as THREE from 'three';
import { POSES } from '../golfer/figure';
import { Golfer } from '../golfer/golfer';
import { LOOKS } from '../golfer/looks';
import type { Look, Who } from '../golfer/looks';
import { MovingFigure } from '../golfer/motion';
import { atTee } from '../model/course';
import type { Spot } from '../model/course';
import type { Stage } from '../world/stage';
import { Companion } from './companion';
import type { Player } from './referee';

type PoseName = keyof typeof POSES;
const BALL_GAP = 0.96;
/** Zuschauer neben dem Schlag: Platz rechts vor dem Ball, Drehung. Am Grün stehen sie hinter dem Loch. */
const SPOTS: [number, number, number][] = [[3.75, -4.3, -0.45], [5.0, -3.0, -0.8], [6.35, -1.9, -0.95]];
const GREEN: [number, number][] = [[2.6, 3.4], [-1.7, 4.8], [3.7, 1.9]];
/** So schaut jede Figur zu, wenn sie nicht dran ist. */
const CROWD: [Who, PoseName, PoseName][] = [['lina', 'point', 'point2'], ['jonas', 'lean', 'lean2'], ['paul', 'cheer', 'cheer2'], ['miriam', 'cheer', 'cheer2']];

/** `hi`: So viele Sekunden hüpft jemand noch, weil er gerade grüßt. */
interface Fan { who: Who; key: string; fig: MovingFigure; y: number; hop: number; pace: number; hi: number }
const keyOf = (look: Look) => look.key ?? look.name;
const fanOf = (look: Look, a: PoseName, b: PoseName) => new MovingFigure(look, [{ at: 0, pose: POSES[a]() }, { at: 1, pose: { ...POSES[b](), mood: POSES[a]().mood } }], 2);

/** Alle Figuren: wer spielt, wer zuschaut, das Caddie-Tierchen, und wo sie stehen. */
export class Actors {
  /** Alles, was hier Schatten wirft. Wächst mit, wenn eine Figur dazukommt. */
  readonly meshes: THREE.Object3D[] = [];
  readonly pal: Companion;
  private readonly golfers = new Map<string, Golfer>();
  private readonly fans: Fan[];
  private readonly stage: Stage;
  private look: Look = LOOKS.miriam;
  private who: Who = 'miriam';
  private ball: Spot = { x: 0, z: 0 };
  private joy = 0;
  /** Sekunden seit dem Sieg, 0 heißt: noch nicht. */
  private won = 0;
  constructor(stage: Stage) {
    this.stage = stage;
    this.fans = CROWD.map(([who, a, b], i) => ({ who, key: who, fig: fanOf(LOOKS[who], a, b), y: 0, hop: a === 'cheer' ? 0.16 : 0, pace: a === 'cheer' ? 5.2 : 1.6 + i * 0.35, hi: 0 }));
    this.enter(...this.fans.map((f) => f.fig.mesh));
    this.pal = new Companion(stage, (mesh) => this.enter(mesh));
  }
  private enter(...meshes: THREE.Object3D[]): void { this.meshes.push(...meshes); this.stage.scene.add(...meshes); }
  /** Bewegungen einer Figur bauen. Am besten vor dem Spiel, damit beim Wechsel nichts stockt. Zuschauend trägt sie dieselben Sachen. */
  prepare({ who, look, pet }: Player): void {
    const fan = this.fans.find((f) => f.who === who)!, key = keyOf(look), [, a, b] = CROWD.find(([w]) => w === who)!;
    if (fan.key !== key) {
      const old = fan.fig.mesh, { mesh } = fan.fig = fanOf(look, a, b);
      fan.key = key; mesh.position.copy(old.position); mesh.rotation.copy(old.rotation); mesh.visible = old.visible;
      this.stage.scene.remove(old); this.meshes.splice(this.meshes.indexOf(old), 1); old.geometry.dispose(); (old.material as THREE.Material).dispose();
      this.enter(mesh);
    }
    if (!this.golfers.has(key)) {
      const golfer = new Golfer(look);
      this.golfers.set(key, golfer); this.enter(...golfer.meshes);
    }
    this.pal.prepare(pet);
  }
  private get now(): Golfer { return this.golfers.get(keyOf(this.look))!; }

  /** Alle ziehen an einen neuen Ort um. `aim` ist die Blickrichtung, `goal` das Loch, sobald es nah genug zum Zuschauen ist. */
  gather(player: Player, ball: Spot, aim: number, putting: boolean, goal: Spot | null): void {
    const { who } = player, { fields } = this.stage, here = fields.height(ball.x, ball.z);
    this.prepare(player);
    this.look = player.look; this.who = who; this.ball = ball; this.won = 0;
    for (const golfer of this.golfers.values()) golfer.hide();
    this.now.ready(putting);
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
    this.pal.join(player.pet, ball, aim, putting);
  }
  /** Spieler neben den Ball stellen, ausgerichtet auf die Schlagrichtung. */
  face(aim: number): void {
    const gap = BALL_GAP * this.look.size, x = this.ball.x - gap * Math.cos(aim), z = this.ball.z - gap * Math.sin(aim);
    this.now.place(x, this.stage.fields.height(x, z), z, Math.PI / 2 - aim);
  }
  /** Haltung nach Sekunden seit Beginn des Schwungs. */
  swing(seconds: number): void { if (!this.won) this.now.swing(seconds); }
  /** Ruhiges Wippen beim Zielen. */
  wait(t: number): void { this.now.move(0.012 + 0.012 * Math.sin(t * 2.2)); }
  cheer(seconds = 99): void { this.joy = 1; this.pal.feel('joy', seconds); }
  /** Am besten von allen, aber nicht im Loch: freuen ohne Siegerpose. */
  rejoice(): void { const { spot } = this.now; this.cheer(); this.pal.celebrate(spot, Math.PI / 2 - spot.yaw); }
  /** Wo die Hauptfigur steht. */
  get spot(): THREE.Vector3 { const { x, y, z } = this.now.spot; return new THREE.Vector3(x, y, z); }
  /** Der Ball ist drin: Siegerpose. Wer von weit weg getroffen hat, jubelt gleich neben dem Loch. */
  triumph(hole: Spot): void {
    const { x, z, yaw } = this.now.spot, aim = Math.PI / 2 - yaw;
    if (Math.hypot(x - hole.x, z - hole.z) > 16) { this.ball = { x: hole.x - Math.sin(aim) * 1.6, z: hole.z + Math.cos(aim) * 1.6 }; this.face(aim); }
    this.won = 0.001; this.now.win(0); this.joy = 1;
    this.pal.celebrate(this.now.spot, aim);
  }
  /** Für die Wiederholung machen Figur und Tierchen das Bild frei. */
  away(on: boolean): void { this.now.visible = !on; this.pal.hide(on); }
  /** Jemand grüßt: die Figur hüpft. Liefert den Punkt über ihrem Kopf, falls sie zu sehen ist. */
  greet(who: Who): (() => THREE.Vector3) | null {
    const over = (p: THREE.Vector3Like, size: number) => new THREE.Vector3(p.x, p.y + 2.35 * size, p.z);
    if (who === this.who) { const { now, look } = this; return () => over(now.spot, look.size); }
    const fan = this.fans.find((f) => f.who === who)!, { mesh } = fan.fig;
    fan.hi = 1.8;
    return mesh.visible ? () => over(mesh.position, LOOKS[who].size) : null;
  }
  tick(t: number, dt: number): void {
    this.joy = Math.max(0, this.joy - dt * 0.4);
    if (this.won) {
      this.now.win(this.won += dt);
      if (this.won < 4) this.joy = Math.max(this.joy, 0.7);
    }
    for (const f of this.fans) {
      const { fig, y, hop, pace } = f, joy = Math.max(this.joy, f.hi > 0 ? 1 : 0), k = 0.5 + 0.5 * Math.sin(t * pace + y * 7 + fig.mesh.position.x), h = Math.max(hop, joy * 0.22);
      f.hi -= dt;
      fig.set(k);
      fig.mesh.position.y = y + Math.abs(Math.sin(t * Math.max(pace, joy * 6) * 0.9 + fig.mesh.position.x)) * h;
    }
    this.pal.tick(t, dt);
  }
}
