import type { Fanfare } from '../hud/fanfare';
import type { Hud } from '../hud/hud';
import { heroPicture } from '../hud/snapshot';
import type { Grade } from '../model/aiming';
import type { Boost } from '../model/boost';
import { FEATS } from '../model/feats';
import type { FeatId } from '../model/feats';
import type { Spot } from '../model/course';
import { RATE, SPEED } from '../model/flight';
import type { Flight } from '../model/flight';
import type { Sound } from '../sound/sound';
import type { Stage } from '../world/stage';
import type { Actors } from './actors';
import type { BallView } from './ballView';
import type { Film } from './film';
import type { Player } from './referee';
import { bonusOf } from './streaks';
import { Tempo } from './tempo';
import { thrillOf } from './thrill';
import type { Thrill } from './thrill';

const WORD: Record<Grade, string> = { perfect: 'Juhuu!', good: 'Gut!', off: 'Verzogen' };
/** Auftritt der Figur (Sekunden, wie in fanfare.module.css) und Abstand der Herzschläge am Loch. */
const ENTRANCE = 0.95, HEARTBEAT = 0.42;
/** Ab dieser Weite ist ein versenkter Schlag eine Wiederholung wert. */
const FAR = 30;

export interface Cast { stage: Stage; sound: Sound; hud: Hud; fanfare: Fanfare; ball: BallView; film: Film; actors: Actors }

/** Die Show um den Schlag herum: Zeitlupe, Auftritt, Jubel, Spannung am Loch, Wiederholung. Am Ergebnis ändert sie nie etwas. */
export class Show {
  private readonly tempo = new Tempo();
  private readonly heroes = new Map<string, HTMLCanvasElement>();
  private readonly cast: Cast;
  private flight!: Flight;
  private boost: Boost = '';
  private thrill: Thrill | null = null;
  private pulse = 0;
  private entered = false;
  /** Stelle auf der Flugbahn, an der die Wiederholung gerade ist. */
  private again: number | null = null;
  constructor(cast: Cast) { this.cast = cast; }
  /** Bild der Figur für ihren Auftritt, am besten schon vor dem ersten Schlag. */
  prepare({ look }: Player): void { const key = look.key ?? look.name; if (!this.heroes.has(key)) this.heroes.set(key, heroPicture(this.cast.stage, look)); }
  /** Generalprobe hinter der Ladeanzeige: was einmal gemalt wurde, stockt beim ersten Treffer nicht mehr. */
  async rehearse(): Promise<void> {
    const { hud, fanfare } = this.cast, [hero] = this.heroes.values();
    hud.pop(WORD.perfect, 'perfect', 'Perfekt getroffen');
    fanfare.enter('turbo', hero);
    hud.root.toggleAttribute('data-probe', true);
    // Zwei Bilder lang, im Hintergrund kommt keines: dann geht es nach kurzer Zeit trotzdem weiter
    await Promise.race([new Promise((go) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(go)))), new Promise((go) => setTimeout(go, 600))]);
    hud.root.toggleAttribute('data-probe', false);
    fanfare.leave(); hud.hush();
  }
  /** Echte Sekunden hinein, Spielsekunden heraus. */
  tick(dt: number): number { return this.tempo.tick(dt); }
  get replaying(): boolean { return this.again !== null; }

  /** Der Schlag steht fest. */
  plan(f: Flight, boost: Boost, pin: Spot): void {
    this.flight = f; this.boost = boost; this.thrill = thrillOf(f, pin); this.entered = false; this.pulse = 0;
    this.cast.ball.impact.plan(f, boost);
  }
  /** Ausgeholt: bei einem Spezialschlag bleibt die Welt kurz stehen, und die Figur springt ins Bild. */
  windup({ look }: Player): void {
    if (!this.boost || this.entered) return;
    this.entered = true;
    this.cast.fanfare.enter(this.boost, this.heroes.get(look.key ?? look.name));
    this.cast.sound.play('enter', 0.8);
    this.tempo.slow(ENTRANCE, 0);
  }
  /** Der Schläger trifft den Ball. `run`: der wievielte perfekte Treffer hintereinander. */
  strike(grade: Grade, run: number, putting: boolean, mine: boolean, seat: number): void {
    const { hud, sound, ball, film, fanfare, actors } = this.cast, bonus = mine ? bonusOf(run) : 0;
    if (bonus) hud.pay(seat, bonus, this.spot);
    hud.pop(run > 1 ? `Perfekt x${run}!` : WORD[grade], grade, grade !== 'perfect' ? '' : bonus ? `+${bonus} Münzen` : run > 1 ? 'Juhuu!' : 'Perfekt getroffen', run);
    if (grade === 'perfect') {
      sound.play('juhu', putting ? 0.45 : 0.75, 1 + Math.min(4, run - 1) * 0.05);
      if (run > 1) sound.play('combo', 0.6, 1 + Math.min(5, run - 2) * 0.09);
    }
    if (putting) return;
    ball.impact.start(this.flight, ball.at);
    if (grade !== 'perfect') return;
    ball.impact.glory(this.flight, ball.at, run);
    fanfare.flash(); film.punch(); actors.cheer();
    sound.play('clap', 0.45);
    this.tempo.slow(0.42, 0.14);
  }
  /** Ein Kunststück! Alle sehen, was es war, und die Münzen fliegen zu dem, dem es gelungen ist. */
  honor(feat: FeatId, seat: number): void {
    const { hud, sound } = this.cast, { name, coins } = FEATS[feat];
    hud.pop(`${name}!`, 'feat', `+${coins} Münzen`);
    hud.pay(seat, coins, this.spot);
    sound.play('combo', 0.7, 1.12);
  }
  /** Wo der Ball gerade im Bild ist, in Anteilen von links oben. */
  private get spot(): { x: number; y: number } {
    const { x, y } = this.cast.ball.at.clone().project(this.cast.stage.camera), inside = (v: number) => Math.min(0.94, Math.max(0.06, v));
    return { x: inside((x + 1) / 2), y: inside((1 - y) / 2) };
  }
  /** Einmal pro Bild im Flug. Meldet, ob es gerade am Loch spannend wird. */
  watch(s: number, dt: number): boolean {
    const { thrill } = this;
    if (!thrill || s < thrill.from || s >= thrill.to) return false;
    this.tempo.slow(0.05, thrill.speed);
    if ((this.pulse -= dt) <= 0) { this.pulse = HEARTBEAT; this.cast.sound.play('beat', 0.9); }
    return true;
  }
  /** Von weit weg versenkt? Dann gibt es das gleich noch einmal zu sehen. */
  get worthy(): boolean { return !!this.flight?.holed && this.flight.land > 0 && this.flight.carry > FAR; }
  encore(): void {
    const { path, land } = this.flight, last = (path.length - 1) / RATE;
    this.again = Math.max(0, land / RATE - 1.1, last - 4.5);
    this.pulse = 0;
    this.cast.ball.rewind(this.flight, this.again, this.boost);
    this.cast.actors.away(true); this.cast.fanfare.replay(true);
    this.cast.sound.play('enter', 0.5, 1.3);
    this.play(0, 0, true);
  }
  /** Ein Bild der Wiederholung. Liefert `false`, sobald sie vorbei ist. */
  play(dt: number, real: number, cut = false): boolean {
    if (this.again === null) return false;
    const { ball, film, sound } = this.cast, f = this.flight, end = (f.path.length - 1) / RATE, before = this.again;
    this.again += dt * SPEED;
    if (before <= end) {
      this.watch(this.again, real);
      ball.follow(f, Math.min(end, this.again), dt);
      if (this.again > end) { sound.play('cup', 1); sound.play('clap', 0.7); ball.particles.burst('confetti', ball.at, 0.9); }
    } else ball.sink(f, this.again - end);
    film.encore(ball.at, real, cut);
    if (this.again > end + 0.9) { this.stop(); return false; }
    return true;
  }
  stop(): void {
    if (this.again === null) return;
    this.again = null;
    this.cast.actors.away(false); this.cast.fanfare.replay(false);
    this.cast.ball.sink(this.flight, 9);
  }
}
