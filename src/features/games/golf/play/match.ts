import * as THREE from 'three';
import { Ball } from '../fx/ball';
import { Controls } from '../hud/controls';
import type { Hud, Phase } from '../hud/hud';
import { gradeOf, missOf, SWEEP } from '../model/aiming';
import type { Aiming, Grade } from '../model/aiming';
import { advise } from '../model/caddie';
import type { Advice } from '../model/caddie';
import { PIN, TEE } from '../model/course';
import type { Spot } from '../model/course';
import { RATE } from '../model/flight';
import type { Flight } from '../model/flight';
import { PuttState } from '../model/puttState';
import { nameOf, Round } from '../model/round';
import type { Outcome } from '../model/round';
import { ShotState } from '../model/shotState';
import { settle } from '../model/stroke';
import type { Lie, Stroke } from '../model/stroke';
import type { Sound } from '../sound/sound';
import type { Stage } from '../world/stage';
import { Actors, STROKE, SWING } from './actors';
import { BallView } from './ballView';
import { Film } from './film';
import { Guides } from './guides';
import { Pace } from './pace';
import type { Player, Referee, Shown } from './referee';

const SPEED = 1.15, TURN = 0.7, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const WORD: Record<Grade, string> = { perfect: 'Perfekt!', good: 'Gut!', off: 'Verzogen' };
const atTee = ({ x, z }: Spot) => x === TEE.x && z === TEE.z;

/** Eine Bahn vom Abschlag bis ins Loch, allein oder zu mehreren. Hält den Ablauf zusammen: Regeln, Bild und Ton liegen in eigenen Teilen. */
export class Match {
  readonly pace: Pace;
  private readonly stage: Stage;
  private readonly sound: Sound;
  private readonly hud: Hud;
  private readonly referee: Referee;
  private readonly actors: Actors;
  private readonly ball: BallView;
  private readonly others: Ball[] = [];
  private readonly film: Film;
  private readonly guides: Guides;
  private readonly controls: Controls;
  /** Das Schlussbild steht. */
  private readonly ended: () => void;
  private game = 0;
  private rounds: Round[] = [];
  private seat = 0;
  private table = '';
  private state!: Aiming;
  private advice: Advice = { bold: null, safe: null };
  private phase: Phase = 'aim';
  /** Sekunden in dieser Phase, im Zeigerlauf und seit Beginn des Schwungs. */
  private since = 0;
  private beat = 0;
  private swing = 0;
  private needle = 0;
  /** Ein Schlag von einem anderen Gerät: die Figur dreht sich erst dorthin, dann schwingt sie. */
  private replay: Shown | null = null;
  private flight!: Flight;
  private outcome!: Outcome;
  private grade: Grade = 'good';

  constructor(stage: Stage, sound: Sound, hud: Hud, referee: Referee, actors: Actors, ended: () => void) {
    this.ended = ended;
    this.stage = stage; this.sound = sound; this.hud = hud; this.referee = referee; this.actors = actors;
    this.ball = new BallView(stage, sound);
    actors.meshes.push(this.ball.mesh);
    this.film = new Film(stage);
    this.guides = new Guides(stage, hud.root);
    this.pace = new Pace(stage);
    this.controls = new Controls(stage, hud, sound, { aiming: () => this.state, free: () => this.free, hit: () => this.strike(), skip: () => this.skip() });
    this.start();
  }
  dispose(): void { this.controls.dispose(); }
  /** Erst wenn alle Programme bereit sind: Schatten festhalten und alles einmal vorab zeichnen. */
  warm(): void {
    this.ball.warm(() => this.stage.warm());
    this.stage.settle(this.actors.meshes, V(TEE.x + 2, this.stage.fields.height(TEE.x, TEE.z), TEE.z), 14);
    this.stage.shadows(true);
  }
  /** Warten andere oder ist alles vorbei, genügt die halbe Bildrate. */
  get calm(): boolean { return this.phase === 'done' || (this.phase === 'aim' && !this.player.mine && !this.replay); }
  get steady(): boolean { return this.phase === 'aim'; }
  private get player(): Player { return this.referee.players[this.seat]; }
  private get round(): Round { return this.rounds[this.seat]; }
  private get free(): boolean { return this.phase === 'aim' && this.player.mine && !this.replay; }

  /** Neue Runde: alle an den Abschlag, oder weiter, wo der Server die Bälle liegen hat. */
  private start(): void {
    const { referee, stage } = this;
    this.game = referee.game;
    this.rounds = referee.lies.map(() => new Round(stage.fields));
    for (let i = this.others.length; i < referee.players.length; i++) {
      const ball = new Ball();
      ball.mesh.castShadow = false; ball.size = 5;
      this.others.push(ball); stage.scene.add(ball.mesh);
    }
    this.hud.wind(referee.wind);
    const next = referee.next();
    this.seat = typeof next === 'number' ? next : 0;
    this.turn();
    if (next === 'done') this.finish();
  }
  /** Nächster Schlag: alles zieht dorthin um, wo der Ball des Nächsten liegt. */
  private turn(): void {
    const { stage, referee, player } = this, { fields } = stage;
    this.rounds.forEach((r, i) => { r.lie = referee.lies[i]; });
    const { round } = this, { ball } = round;
    this.state = round.putting ? new PuttState(fields, ball) : new ShotState(fields, ball, referee.wind);
    this.advice = { bold: null, safe: null };
    if (this.state instanceof ShotState) {
      this.advice = advise(fields, this.state);
      const goal = (round.careful ? this.advice.safe ?? this.advice.bold : this.advice.bold ?? this.advice.safe)!;
      this.state.aimAt(goal.x, goal.z);
    }
    const { mode, shot } = this.state, putting = mode === 'putt';
    this.state.changed = () => this.preview();
    this.replay = null;
    this.hud.mode(mode);
    this.actors.gather(player.who, ball, shot.aim, putting, round.far < 45 ? PIN : null);
    this.ball.ball.color = player.color;
    this.ball.lay(ball); this.ball.ball.size = putting ? 9 : 7;
    stage.pin.scale.setScalar(this.guides.flagSize(ball));
    stage.grid.value = putting ? 1 : 0;
    const middle = putting ? V((ball.x + PIN.x) / 2, 0, (ball.z + PIN.z) / 2) : V(ball.x + Math.cos(shot.aim) * 2, 0, ball.z + Math.sin(shot.aim) * 2);
    middle.y = fields.height(middle.x, middle.z);
    this.lay();
    this.sit();
    this.needle = 0; this.beat = 0;
    this.guides.opacity = player.mine ? 1 : 0;
    this.go('aim');
    this.preview();
    stage.lawn.plan(ball, atTee(ball) ? 0 : this.toPin(ball));
    stage.moveTo(ball, this.film.stand(ball, shot.aim, putting), middle, putting ? 9 + round.far / 2 : 14);
    if (player.mine && referee.players.length > 1) { this.hud.pop('Du bist dran!', 'call'); this.sound.play('pop', 0.8); }
  }
  private toPin({ x, z }: Spot): number { return Math.atan2(PIN.x - x, -(PIN.z - z)); }
  /** Die Bälle der anderen liegen sichtbar in ihrer Farbe da, wo sie weiterspielen. */
  private lay(): void {
    const { players } = this.referee, waiting: { spot: Spot; color: string }[] = [];
    this.others.forEach((o, i) => {
      const r = this.rounds[i];
      o.mesh.visible = i < players.length && i !== this.seat && !r.over && !atTee(r.ball);
      if (!o.mesh.visible) return;
      o.color = players[i].color;
      o.at.set(r.ball.x, this.stage.fields.height(r.ball.x, r.ball.z) + 0.07, r.ball.z);
      waiting.push({ spot: r.ball, color: players[i].color });
    });
    this.hud.lie(this.round, waiting);
  }
  /** Spielerliste zeigen. Wechselt noch jemand die Figur, kommt das hier an. */
  private sit(): void {
    const { players } = this.referee;
    this.table = this.seats;
    this.hud.players(players); this.hud.turn(players, this.seat);
    this.rounds.forEach((r, i) => this.hud.score(i, r.strokes));
  }
  private get seats(): string { return this.referee.players.map((p) => `${p.id}${p.who}`).join(); }
  private preview(): void {
    this.actors.face(this.state.shot.aim);
    this.guides.show(this.state, this.advice, (p) => { if (this.free) { this.state.aimAt(p.x, p.z); this.sound.play('aim', 0.6); } });
    this.controls.show();
  }
  private go(phase: Phase): void { this.phase = phase; this.since = 0; this.hud.phase(phase); }

  strike(): void {
    if (!this.free) return;
    const miss = missOf(this.state.risk, this.needle), stroke = this.state.stroke(miss);
    this.launch(stroke);
    this.referee.struck(this.seat, stroke, this.round.lie);
  }
  private launch({ miss }: Stroke, lie?: Lie): void {
    const { round, state } = this, before = round.lie, hit = state.hit(miss);
    this.grade = gradeOf(state.risk, miss);
    this.flight = lie ? settle(hit, before, lie) : hit;
    this.outcome = round.play(this.flight);
    if (lie) round.lie = lie;
    this.replay = null;
    this.hud.pop(WORD[this.grade], this.grade);
    this.swing = 0;
    // Der nächste Standort steht meist schon fest: den Rasen dort in Ruhe während des Flugs vorbereiten
    const next = this.rounds.map((_, i) => this.rounds[(this.seat + 1 + i) % this.rounds.length]).find((r) => !r.over)?.ball ?? TEE;
    this.stage.lawn.plan(next, atTee(next) ? 0 : this.toPin(next));
    if (state.mode === 'shot') this.sound.play('back', 0.6);
    this.go('swing');
  }

  frame(t: number, dt: number): void {
    this.since += dt;
    if (this.referee.game !== this.game) this.start();
    this.stage.tick(t);
    this.sound.tick(dt);
    if (this.phase === 'aim') this.aiming(t, dt);
    else if (this.phase === 'swing') this.swinging(dt);
    else {
      if (this.phase === 'fly') this.flying(dt);
      else this.resting(dt);
      this.stage.lawn.work(1.2);
    }
    this.actors.tick(t, dt);
    this.guides.tick(this.stage.camera);
    this.ball.tick(dt, this.stage.camera);
    for (const o of this.others) if (o.mesh.visible) o.scale(this.stage.camera);
    this.stage.shadows(this.phase !== 'fly' || this.film.short || this.swing < 2);
    this.stage.render();
  }
  private aiming(t: number, dt: number): void {
    const { referee } = this;
    if (this.replay) {
      if (this.since > TURN) { const { stroke, lie } = this.replay; this.launch(stroke, lie); }
    } else {
      const next = referee.next();
      // Der Server ist weiter als wir, zum Beispiel nach einer Pause: dort weitermachen
      if (next === 'done') { this.finish(); return; }
      if (next !== null && (next !== this.seat || referee.lies[next].strokes !== this.round.strokes)) { this.seat = next; this.turn(); }
      if (this.seats !== this.table) { const { who } = this.player; this.actors.prepare(who); this.turn(); }
      this.replay = referee.incoming();
      if (this.replay) { this.since = 0; this.guides.opacity = 1; this.state.take(this.replay.stroke); }
    }
    if (this.phase !== 'aim') return;
    if (this.free) {
      this.beat += dt * this.state.risk.speed;
      this.needle = Math.sin(this.beat) * SWEEP;
      this.hud.needle(this.needle);
    }
    this.actors.wait(t);
    this.film.address(this.state.shot.aim, dt);
  }

  private swinging(dt: number): void {
    const putting = this.state.mode === 'putt', beat = putting ? STROKE : SWING, { sound, ball, grade } = this;
    if (!putting && this.swing < SWING.hold && this.swing + dt >= SWING.hold) sound.play('whoosh', 0.8);
    this.swing += dt;
    this.actors.swing(this.swing);
    this.film.swing(Math.min(1, this.swing / beat.hit), dt);
    if (this.swing < beat.hit) return;
    sound.play(putting ? 'putt' : grade, 0.9);
    if (!putting) {
      ball.particles.burst('grass', ball.at, 0.9);
      if (grade === 'perfect') { ball.particles.burst('star', ball.at, 1.2); this.actors.cheer(); sound.play('clap', 0.45); }
    }
    this.film.plan(this.flight, this.state.from);
    this.go('fly');
    this.since = this.swing - beat.hit;
  }
  private flying(dt: number): void {
    const f = this.flight, putting = this.state.mode === 'putt', s = this.since * (putting ? 1.1 : SPEED), air = f.land / RATE;
    this.swing += dt;
    this.actors.swing(this.swing);
    const k = this.ball.follow(f, s, dt);
    // Nach der Landung haben Ziel und Hilfslinie ihren Dienst getan
    this.guides.opacity = putting ? Math.max(0.25, 1 - s) : s < air ? 1 : Math.max(0, 1 - (s - air) * 1.8);
    this.film.follow(this.ball.at, s, dt);
    if (k >= f.path.length - 1.01) this.arrive();
  }
  private arrive(): void {
    const { round, sound, outcome, ball } = this, f = this.flight, close = this.state.mode === 'shot' && outcome.kind === 'lie' && round.far < 6;
    if (f.holed) {
      sound.play('cup', 1); sound.play('win', 0.8); sound.play('clap', 0.7);
      ball.particles.burst('confetti', ball.at, 1.1); ball.particles.burst('star', ball.at, 0.8);
      this.actors.triumph(PIN);
    } else if (close) { ball.particles.burst('confetti', ball.at, 1); sound.play('win', 0.8); sound.play('clap', 0.6); this.actors.cheer(); }
    else sound.play(outcome.kind === 'lie' && (f.rest.ground === 'green' || f.rest.ground === 'fairway') ? 'land' : 'oops', 0.6);
    this.hud.result(f.holed ? nameOf(round.strokes) : close ? 'Wahnsinn!' : outcome.title, outcome.text);
    this.hud.score(this.seat, round.strokes);
    this.go('rest');
  }
  /** So lange bleibt das Ergebnis stehen. */
  private get hold(): number { return this.round.over ? 2.6 : this.state.mode === 'putt' ? 1.5 : 2.2; }
  private resting(dt: number): void {
    const f = this.flight as Flight | undefined, { since, hold } = this;
    this.actors.swing((this.swing += dt));
    if (this.phase === 'done') { this.film.triumph(this.actors.golfer, dt); return; }
    if (!f) return;
    if (f.holed && since > 0.6) this.film.triumph(this.actors.golfer, dt);
    else this.film.rest(dt);
    this.ball.rest(f, since);
    this.guides.opacity = f.rest.ground === 'water' ? Math.max(0, 1 - since * 2.5) : 0;
    if (since < hold) return;
    const next = this.referee.next();
    // Noch keine Antwort vom Server: das Bild bleibt einfach stehen
    if (next === null) return;
    if (next === 'done') { this.finish(); return; }
    this.hud.cut(true);
    if (since < hold + 0.3) return;
    this.seat = next;
    this.turn();
    this.hud.cut(false);
  }
  /** Alle fertig: der Beste jubelt am Loch. */
  private finish(): void {
    const { rounds, referee } = this;
    rounds.forEach((r, i) => { r.lie = referee.lies[i]; });
    const best = rounds.reduce((a, r, i) => (rank(r) < rank(rounds[a]) ? i : a), 0), here = best === this.seat && this.flight?.holed;
    if (!here) {
      const { who } = referee.players[this.seat = best], goal = rounds[best].holed ? { x: PIN.x + 1.1, z: PIN.z + 1.4 } : rounds[best].ball, aim = this.toPin(goal);
      this.actors.gather(who, goal, aim, true, PIN);
      this.film.stand(goal, aim, true);
      this.stage.moveTo(goal, goal, V(goal.x, this.stage.fields.height(goal.x, goal.z), goal.z), 14);
      if (rounds[best].holed) this.actors.triumph(PIN);
      this.ball.mesh.visible = false;
      this.film.triumph(this.actors.golfer, 0, true);
    }
    this.guides.opacity = 0;
    this.sit();
    this.go('done');
    this.ended();
  }
  /** Antippen kürzt die Pause ab. */
  private skip(): void { if (this.phase === 'rest' && this.since > 0.5) this.since = Math.max(this.since, this.hold); }
}
const rank = (r: Round) => (r.holed ? r.strokes : 99);
