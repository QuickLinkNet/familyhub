import * as THREE from 'three';
import { Ball } from '../fx/ball';
import { Controls } from '../hud/controls';
import { Fanfare } from '../hud/fanfare';
import type { Hud, Phase } from '../hud/hud';
import { gradeOf } from '../model/aiming';
import type { Aiming, Grade } from '../model/aiming';
import type { Boost } from '../model/boost';
import { advise } from '../model/caddie';
import type { Advice } from '../model/caddie';
import type { EmoteId } from '../model/emotes';
import { featOf } from '../model/feats';
import type { FeatId } from '../model/feats';
import { atTee, TEE } from '../model/course';
import type { Spot } from '../model/course';
import { RATE, SPEED } from '../model/flight';
import type { Flight } from '../model/flight';
import { PuttState } from '../model/puttState';
import { meters, nameOf, Round } from '../model/round';
import type { Outcome } from '../model/round';
import { ShotState } from '../model/shotState';
import { worthOf } from '../model/standings';
import { OUT, settle } from '../model/stroke';
import type { Lie, Stroke } from '../model/stroke';
import type { Sound } from '../sound/sound';
import type { Stage } from '../world/stage';
import { STROKE, SWING } from '../golfer/swings';
import type { Actors } from './actors';
import { BallView } from './ballView';
import { Banter } from './banter';
import { Film } from './film';
import { Guides } from './guides';
import { EasyMeter, ProMeter, storedStyle, storeStyle } from './meter';
import type { Style, Swung } from './meter';
import { Pace } from './pace';
import { placeOf } from './referee';
import type { Player, Referee, Shown } from './referee';
import type { Bag } from './bag';
import { Show } from './show';
import { count, emptyTally } from './tally';
import type { Tally } from './tally';

/** `DOWN`: Der Schläger saust herunter, erst nach dem Auftritt der Figur. `ENCORE`: So lange jubelt sie vor der Wiederholung. */
const TURN = 0.7, PUTT_SPEED = 1.1, DOWN = SWING.hold + 0.04, ENCORE = 1.5, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

export interface Links {
  /** Zielhilfe dieser Person: wie sie eingestellt ist, und wer eine Änderung wissen will. */
  help: boolean; helped: (on: boolean) => void;
  /** Helfer aus dem eigenen Beutel */
  bag: Bag;
  /** Das Schlussbild dieses Abschnitts steht. */
  ended: (tally: Tally) => void;
}

/** Ein Abschnitt vom ersten bis zum letzten Schlag, allein oder zu mehreren. Hält den Ablauf zusammen: Regeln, Bild und Ton liegen in eigenen Teilen. */
export class Match {
  readonly pace: Pace;
  private readonly stage: Stage;
  private readonly sound: Sound;
  private readonly hud: Hud;
  private readonly referee: Referee;
  private readonly actors: Actors;
  private readonly links: Links;
  private readonly ball: BallView;
  private readonly others: Ball[] = [];
  private readonly film: Film;
  private readonly guides: Guides;
  private readonly controls: Controls;
  private readonly show: Show;
  private readonly banter: Banter;
  private readonly easy = new EasyMeter();
  private readonly pro = new ProMeter();
  style: Style = storedStyle();
  help: boolean;
  /** War die Zielhilfe bei diesem Schlag von Anfang an aus? Wer kurz hingesehen hat, spielt ihn mit Hilfe. */
  private bare = false;
  private place = '';
  private rounds: Round[] = [];
  private tally: Tally = emptyTally();
  private seat = 0;
  private table = '';
  private state!: Aiming;
  private advice: Advice = { bold: null, safe: null };
  private phase: Phase = 'aim';
  /** Sekunden in dieser Phase und seit Beginn des Schwungs. */
  private since = 0;
  private swing = 0;
  /** Ein Schlag von einem anderen Gerät: die Figur dreht sich erst dorthin, dann schwingt sie. */
  private replay: Shown | null = null;
  private stroke!: Stroke;
  private flight!: Flight;
  private outcome!: Outcome;
  private grade: Grade = 'good';
  private feat: FeatId | null = null;
  /** Lief die Wiederholung schon? */
  private seen = false;
  /** Perfekte Treffer hintereinander, dieser mitgezählt. */
  private run = 0;
  /** Sekunden auf der Uhr des Spiels: in der Zeitlupe läuft sie langsamer. */
  private clock = 3;

  constructor(stage: Stage, sound: Sound, hud: Hud, referee: Referee, actors: Actors, links: Links) {
    this.links = links; this.help = links.help;
    this.stage = stage; this.sound = sound; this.hud = hud; this.referee = referee; this.actors = actors;
    this.ball = new BallView(stage, sound);
    actors.meshes.push(this.ball.mesh);
    this.film = new Film(stage);
    this.guides = new Guides(stage, hud.root);
    this.show = new Show({ stage, sound, hud, fanfare: new Fanfare(hud.root), ball: this.ball, film: this.film, actors });
    this.banter = new Banter(hud, sound, actors);
    this.pace = new Pace(stage);
    this.controls = new Controls(stage, hud, sound, links.bag, { aiming: () => this.state, free: () => this.free && this.pro.beat === 'idle', hit: () => this.strike(), boost: (boost) => this.boost(boost), tapped: () => this.banter.explain(), skip: () => this.skip() });
    this.start();
  }
  dispose(): void { this.controls.dispose(); }
  /** Erst wenn alle Programme bereit sind: Schatten festhalten und alles einmal vorab zeichnen. */
  async warm(): Promise<void> {
    this.ball.warm(() => this.stage.warm());
    this.referee.players.forEach((player) => this.show.prepare(player));
    this.stage.settle(this.actors.meshes, V(TEE.x + 2, this.stage.fields.height(TEE.x, TEE.z), TEE.z), 14);
    this.stage.shadows(true);
    await this.show.rehearse();
  }
  /** Warten andere oder ist alles vorbei, genügt die halbe Bildrate. */
  get calm(): boolean { return this.phase === 'done' || (this.phase === 'aim' && !this.player.mine && !this.replay); }
  get steady(): boolean { return this.phase === 'aim'; }
  private get player(): Player { return this.referee.players[this.seat]; }
  private get round(): Round { return this.rounds[this.seat]; }
  private get pin(): Spot { return this.stage.fields.hole.pin; }
  private get free(): boolean { return this.phase === 'aim' && this.player.mine && !this.replay; }
  /** Schwung wechseln: ein Tipp für alle, drei Tipps für Profis. */
  setStyle(style: Style): void { this.style = style; storeStyle(style); this.pro.reset(); this.hud.style(style); this.meter(); }

  /** Zielhilfe umschalten, auch mitten im Zielen. */
  setHelp(on: boolean): void {
    this.help = on; this.links.helped(on);
    if (on) this.bare = false;
    if (!this.free || this.pro.beat !== 'idle') return;
    this.state.help(on);
    this.banter.tip(this.stage.fields, this.state, this.referee.wind, this.advice);
  }

  /** Neuer Abschnitt: alle an ihren Platz, oder weiter, wo der Server die Bälle liegen hat. */
  private start(): void {
    const { referee, stage } = this, { spot, limit } = referee.legs[referee.leg];
    this.show.stop();
    this.place = placeOf(referee);
    this.tally = emptyTally();
    this.rounds = referee.lies.map(() => new Round(stage.fields, spot, limit));
    for (let i = this.others.length; i < referee.players.length; i++) {
      const ball = new Ball();
      ball.mesh.castShadow = false; ball.size = 5;
      this.others.push(ball); stage.scene.add(ball.mesh);
    }
    this.hud.style(this.style);
    const next = referee.next();
    this.seat = typeof next === 'number' ? next : 0;
    this.turn();
    if (next === 'done') this.finish();
  }
  /** Nächster Schlag: alles zieht dorthin um, wo der Ball des Nächsten liegt. */
  private turn(): void {
    const { stage, referee, player, pin } = this, { fields } = stage;
    this.rounds.forEach((r, i) => { r.lie = referee.lies[i]; });
    const { round } = this, { ball } = round, helped = this.help || !player.mine;
    this.bare = !helped;
    this.state = round.putting ? new PuttState(fields, ball, round.charge, helped) : new ShotState(fields, ball, referee.wind, round.charge, helped);
    this.advice = { bold: null, safe: null };
    if (this.state instanceof ShotState) {
      const { safe, bold, boost } = this.advice = advise(fields, this.state), goal = (round.careful || boost ? safe ?? bold : bold ?? safe)!;
      this.state.aimAt(goal.x, goal.z);
    }
    const { mode, shot } = this.state, putting = mode === 'putt';
    this.state.changed = () => this.preview();
    this.replay = null;
    this.hud.mode(mode);
    this.actors.gather(player, ball, shot.aim, putting, round.far < 45 ? pin : null);
    this.ball.ball.color = player.color;
    this.ball.lay(ball); this.ball.ball.size = putting ? 9 : 7;
    stage.pin.scale.setScalar(this.guides.flagSize(ball));
    stage.grid.value = putting ? 1 : 0;
    const middle = putting ? V((ball.x + pin.x) / 2, 0, (ball.z + pin.z) / 2) : V(ball.x + Math.cos(shot.aim) * 2, 0, ball.z + Math.sin(shot.aim) * 2);
    middle.y = fields.height(middle.x, middle.z);
    this.lay();
    this.sit();
    this.easy.reset(); this.pro.reset(); this.meter();
    this.guides.fade(player.mine ? 1 : 0);
    this.go('aim');
    this.preview();
    stage.lawn.plan(ball, atTee(ball) ? 0 : this.toPin(ball));
    stage.moveTo(ball, this.film.stand(ball, shot.aim, putting), middle, putting ? 9 + round.far / 2 : 14);
    if (player.mine && referee.players.length > 1) { this.hud.pop('Du bist dran!', 'call'); this.sound.play('pop', 0.8); }
    if (player.mine) this.banter.tip(fields, this.state, referee.wind, this.advice); else this.banter.quiet();
  }
  private toPin({ x, z }: Spot): number { const { pin } = this; return Math.atan2(pin.x - x, -(pin.z - z)); }
  /** Die Bälle der anderen liegen sichtbar in ihrer Farbe da, wo sie weiterspielen. */
  private lay(): void {
    const { players, legs, leg, mode } = this.referee, { spot } = legs[leg], waiting: { spot: Spot; color: string }[] = [];
    this.others.forEach((o, i) => {
      const r = this.rounds[i] as Round | undefined, shown = r && (mode === 'near' ? r.over && !r.holed && r.lie.far < OUT : !r.over && Math.hypot(r.ball.x - spot.x, r.ball.z - spot.z) > 0.5);
      if (!r || i >= players.length || i === this.seat || !shown) { o.mesh.visible = false; return; }
      o.mesh.visible = true;
      o.color = players[i].color;
      o.at.set(r.ball.x, this.stage.fields.height(r.ball.x, r.ball.z) + 0.07, r.ball.z);
      waiting.push({ spot: r.ball, color: players[i].color });
    });
    this.hud.lie(this.round, waiting, this.referee);
  }
  /** Spielerliste zeigen. Wechselt noch jemand die Figur, kommt das hier an. */
  private sit(): void {
    const { players } = this.referee;
    this.table = this.seats;
    this.hud.players(players); this.hud.turn(players, this.seat);
    this.rounds.forEach((_, i) => this.score(i));
  }
  /** Am Schild steht die Zahl der Schläge, bei „Nah ran“ der Abstand. */
  private score(seat: number): void {
    const r = this.rounds[seat], near = this.referee.mode === 'near';
    this.hud.score(seat, near ? (r.over ? meters(r.lie.far).replace(' m', '') : '–') : `${r.strokes}`);
    this.hud.streak(seat, this.referee.streaks.of(this.runner(seat)));
  }
  /** Serien gelten für eine ganze Runde. */
  private runner(seat: number): string { return `${this.referee.game}/${this.referee.players[seat].id}`; }
  private get seats(): string { return this.referee.players.map((p) => `${p.id}${p.look.key}${p.glow.color}${p.pet}`).join(); }
  private preview(): void {
    const { state, advice } = this;
    this.actors.face(state.shot.aim);
    this.hud.wind(this.referee.wind, state.gaze, !state.helped);
    this.guides.show(state, advice, (p) => {
      if (!this.free || this.pro.beat !== 'idle') return;
      const boost = p === advice.bold ? advice.boost ?? '' : '';
      if (boost && state.boost !== boost) this.boost(boost); else state.aimAt(p.x, p.z);
      this.sound.play('aim', 0.6);
    });
    this.controls.show();
    this.hud.plan(state.shot.power);
  }
  /** Turbo gewählt. Kennt der Caddie dafür ein eigenes Ziel, wird gleich dorthin gezielt statt blind weiter ins Wasser. */
  private boost(boost: Boost): void {
    const { state, advice: { bold, boost: needed } } = this;
    state.setBoost(boost);
    if (boost && state.boost === needed && bold) state.aimAt(bold.x, bold.z);
  }
  private go(phase: Phase): void { this.phase = phase; this.since = 0; this.hud.phase(phase); }

  /** Der Knopf: beim einfachen Schwung sofort der Schlag, beim Profi-Schwung einer von drei Tipps. */
  strike(): void {
    if (!this.free) return;
    const { state, style, pro } = this, expert = style === 'pro', swung: Swung | null = expert ? pro.tap(state) : this.easy.tap(state);
    if (!swung) { this.meter(); this.sound.play(pro.beat === 'up' ? 'back' : 'tick', 0.5); return; }
    const beat = state.mode === 'putt' ? STROKE : SWING, from = expert ? beat.hold : 0;
    const stroke = state.stroke(swung.miss, this.stage.movers.time + beat.hit - from);
    this.launch(stroke, from, swung.grade);
    this.tally = count(this.tally, { stroke, flight: this.flight, grade: this.grade, putting: state.mode === 'putt', run: this.run, bare: this.bare, feat: this.feat });
    if (stroke.item) this.links.bag.spend(stroke.item);
    this.referee.struck(this.seat, stroke, this.round.lie);
  }
  private launch(stroke: Stroke, from = 0, grade = gradeOf(this.state.risk, stroke.miss), lie?: Lie): void {
    const { round, state } = this, before = round.lie, hit = state.hit(stroke);
    this.stroke = stroke; this.grade = grade;
    this.flight = lie ? settle(hit, before, lie) : hit;
    this.feat = featOf({ flight: this.flight, putting: state.mode === 'putt', strokes: before.strokes + 1, from: before, pin: this.pin, lie: this.stage.fields.ground(before.x, before.z) });
    this.outcome = round.play(this.flight, stroke, grade);
    if (lie) round.lie = lie;
    this.replay = null;
    this.run = this.referee.streaks.add(this.runner(this.seat), grade);
    this.show.plan(this.flight, stroke.boost, this.pin); this.seen = false;
    this.hud.charge(round.charge);
    this.ball.dress(this.player.glow, stroke.boost);
    this.swing = from;
    // Der nächste Standort steht meist schon fest: den Rasen dort in Ruhe während des Flugs vorbereiten
    const next = this.rounds.map((_, i) => this.rounds[(this.seat + 1 + i) % this.rounds.length]).find((r) => !r.over)?.ball ?? TEE;
    this.stage.lawn.plan(next, atTee(next) ? 0 : this.toPin(next));
    if (state.mode === 'shot' && !from) this.sound.play('back', 0.6);
    this.banter.quiet(); this.actors.pal.watch(this.ball.at);
    this.go('swing');
  }

  frame(real: number): void {
    const { referee, stage } = this, dt = this.show.tick(real), t = this.clock += dt;
    this.since += dt;
    // Liegt der nächste Abschnitt auf einer anderen Bahn, baut die Seite sie gerade auf
    if (placeOf(referee) !== this.place && referee.legs[referee.leg].hole === stage.fields.hole.id) this.start();
    stage.tick(t); stage.movers.tick(dt);
    this.sound.tick(real);
    if (this.phase === 'aim') this.aiming(t, dt);
    else if (this.phase === 'swing') this.swinging(dt);
    else {
      if (this.phase === 'fly') this.flying(dt, real);
      else this.resting(dt, real);
      stage.lawn.work(1.2);
    }
    this.actors.tick(t, dt);
    for (const { seat, emote } of referee.greetings?.() ?? []) this.greet(seat, emote);
    this.banter.tick(real, stage.camera);
    this.guides.tick(stage.camera);
    this.ball.tick(dt, stage.camera, this.phase === 'rest' || this.phase === 'done');
    this.film.shake(this.ball.impact.jolt());
    for (const o of this.others) if (o.mesh.visible) o.scale(stage.camera);
    stage.shadows(this.phase !== 'fly' || this.film.short || this.swing < 2);
    stage.render();
  }
  private aiming(t: number, dt: number): void {
    const { referee } = this;
    if (this.replay) {
      if (this.since > TURN) { const { stroke, lie } = this.replay; this.launch(stroke, 0, undefined, lie); }
    } else {
      const next = referee.next();
      // Der Server ist weiter als wir, zum Beispiel nach einer Pause: dort weitermachen
      if (next === 'done') { this.finish(); return; }
      if (next !== null && (next !== this.seat || referee.lies[next].strokes !== this.round.strokes)) { this.seat = next; this.turn(); }
      if (this.seats !== this.table && this.pro.beat === 'idle') { this.actors.prepare(this.player); this.show.prepare(this.player); this.turn(); }
      this.replay = referee.incoming();
      if (this.replay) {
        const { stroke } = this.replay;
        this.since = 0; this.guides.fade(1); this.state.take(stroke);
        this.stage.movers.to(stroke.at - (this.state.mode === 'putt' ? STROKE : SWING).hit - TURN);
      }
    }
    if (this.phase !== 'aim') return;
    if (this.free) this.measure(dt);
    if (this.pro.beat === 'idle') this.actors.wait(t); else this.actors.swing(Math.min(1, this.pro.beat === 'up' ? this.pro.at * 1.2 : 1) * SWING.up);
    this.film.address(this.state.gaze, dt);
  }
  /** Zeiger oder Leiste laufen weiter. */
  private measure(dt: number): void {
    const { state } = this;
    if (this.style === 'easy') { this.easy.tick(dt, state); this.hud.needle(this.easy.needle); return; }
    const { beat } = this.pro;
    if (!this.pro.tick(dt, state)) { this.hud.pop('Nochmal!', 'call'); this.sound.play('oops', 0.5); }
    if (this.pro.beat !== beat) this.meter();
    this.hud.bar(this.pro);
  }
  private meter(): void { this.hud.beat(this.style === 'pro' ? this.pro.beat : 'idle', this.style, this.state?.mode === 'putt'); }

  private swinging(dt: number): void {
    const putting = this.state.mode === 'putt', beat = putting ? STROKE : SWING, { sound, ball, grade, stroke } = this;
    if (!putting && this.swing <= DOWN && this.swing + dt > DOWN) sound.play('whoosh', 0.8);
    this.swing += dt;
    if (this.swing >= beat.hold) this.show.windup(this.player);
    this.actors.swing(this.swing);
    this.film.swing(Math.min(1, this.swing / beat.hit), dt);
    if (this.swing < beat.hit) return;
    this.since = this.swing - beat.hit;
    this.stage.movers.to(stroke.at + this.since);
    sound.play(putting ? 'putt' : grade, 0.9);
    if (!putting) ball.particles.burst('grass', ball.at, 0.9);
    this.film.plan(this.flight, this.state.from);
    this.show.strike(grade, this.run, putting, this.player.mine, this.seat);
    this.hud.streak(this.seat, this.run);
    const { since } = this;
    this.go('fly');
    this.since = since;
  }
  private flying(dt: number, real: number): void {
    const f = this.flight, putting = this.state.mode === 'putt', s = this.since * (putting ? PUTT_SPEED : SPEED), air = f.land / RATE;
    this.swing += dt;
    this.actors.swing(this.swing);
    const k = this.ball.follow(f, s, dt);
    // Nach der Landung haben Ziel und Hilfslinie ihren Dienst getan
    this.guides.fade(putting ? Math.max(0.25, 1 - s) : s < air ? 1 : Math.max(0, 1 - (s - air) * 1.8), Math.max(0, 1 - s * 2));
    // Die Kamera bleibt auch in der Zeitlupe flott
    const tense = this.show.watch(s, real);
    this.film.follow(this.ball.at, s, tense ? real : dt, tense);
    if (k >= f.path.length - 1.01) this.arrive();
  }
  private arrive(): void {
    const { round, sound, outcome, ball, referee, stage } = this, f = this.flight, near = referee.mode === 'near', close = this.state.mode === 'shot' && outcome.kind === 'lie' && round.far < 6;
    if (f.holed) {
      sound.play('cup', 1); sound.play('win', 0.8); sound.play('clap', 0.7);
      ball.particles.burst('confetti', ball.at, 1.1); ball.particles.burst('star', ball.at, 0.8);
      this.actors.triumph(this.pin);
    } else if (close) { ball.particles.burst('confetti', ball.at, 1); sound.play('win', 0.8); sound.play('clap', 0.6); this.actors.cheer(); }
    else sound.play(outcome.kind === 'lie' && (f.rest.ground === 'green' || f.rest.ground === 'fairway') ? 'land' : 'oops', 0.6);
    this.banter.react(outcome, f, this.state.mode === 'putt', near && !f.holed ? this.round.lie.far : round.far, this.state.drift());
    if (this.feat) this.show.honor(this.feat, this.seat);
    if (!this.film.short) stage.shadeAt(ball.at, 9);
    this.hud.result(f.holed ? (near ? 'Drin!' : nameOf(round.strokes, this.stage.fields.hole.par)) : close && !near ? 'Wahnsinn!' : outcome.title, outcome.text);
    this.score(this.seat);
    this.go('rest');
  }
  /** So lange bleibt das Ergebnis stehen. */
  private get hold(): number { return this.round.over ? 2.6 : this.state.mode === 'putt' ? 1.5 : 2.2; }
  private resting(dt: number, real: number): void {
    const f = this.flight as Flight | undefined, { since, hold } = this;
    this.actors.swing((this.swing += dt));
    if (this.phase === 'done') { this.film.triumph(this.actors.spot, dt); return; }
    if (!f) return;
    // Von weit weg versenkt: erst kurz jubeln, dann noch einmal ansehen
    if (this.show.replaying) { this.since -= dt; if (!this.show.play(dt, real)) this.film.triumph(this.actors.spot, 0, true); return; }
    if (this.show.worthy && !this.seen && since > ENCORE) { this.seen = true; this.show.encore(); return; }
    if (f.holed && since > 0.6) this.film.triumph(this.actors.spot, dt);
    else this.film.rest(dt);
    this.ball.rest(f, since);
    this.guides.fade(f.rest.ground === 'water' ? Math.max(0, 1 - since * 2.5) : 0, 0);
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
    const { rounds, referee, pin } = this, rank = (r: Round) => worthOf(referee.mode, r.lie);
    rounds.forEach((r, i) => { r.lie = referee.lies[i]; });
    const best = rounds.reduce((a, r, i) => (rank(r) < rank(rounds[a]) ? i : a), 0), here = best === this.seat && this.flight?.holed;
    if (!here) {
      const { holed, ball } = rounds[best], goal = holed ? { x: pin.x + 1.1, z: pin.z + 1.4 } : ball, aim = this.toPin(goal);
      this.seat = best;
      this.actors.gather(referee.players[best], goal, aim, true, pin);
      this.film.stand(goal, aim, true);
      this.stage.moveTo(goal, goal, V(goal.x, this.stage.fields.height(goal.x, goal.z), goal.z), 14);
      if (holed) this.actors.triumph(pin); else this.actors.rejoice();
      this.ball.mesh.visible = false;
      this.film.triumph(this.actors.spot, 0, true);
    }
    this.guides.fade(0); this.stage.grid.value = 0;
    this.sit();
    this.go('done');
    this.links.ended(this.tally);
  }
  /** Jemand grüßt. Der eigene Gruß ist sofort zu sehen, die anderen bekommen ihn über den Server. */
  greet(seat: number, emote: EmoteId): void { this.banter.greet(this.referee.players, seat, emote); }
  /** Antippen kürzt die Pause ab. */
  private skip(): void {
    if (this.phase !== 'rest' || this.since < 0.5) return;
    this.show.stop(); this.seen = true;
    this.since = Math.max(this.since, this.hold);
  }
}
