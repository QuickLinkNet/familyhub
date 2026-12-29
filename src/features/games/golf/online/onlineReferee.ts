import type { EmoteId, Greeting } from '../model/emotes.ts';
import type { Wind } from '../model/flight.ts';
import { legsOf } from '../model/legs.ts';
import type { Leg, Mode } from '../model/legs.ts';
import type { Result } from '../model/standings.ts';
import { startLie } from '../model/stroke.ts';
import type { Lie, Stroke } from '../model/stroke.ts';
import type { Player, Referee, Shown } from '../play/referee.ts';
import { Streaks } from '../play/streaks.ts';
import type { GolfView, Move } from './types.ts';

const lastOf = ({ emotes }: GolfView): number => emotes.at(-1)?.n ?? 0;
export interface Report { type: 'stroke'; n: number; stroke: Stroke; lie: Lie }

/**
 * Mehrere Geräte, eine Runde: der Server zählt, dieses Gerät spielt die Schläge der anderen nach. `shown` ist der
 * letzte Schlag, der hier zu sehen war. Fehlt dazwischen etwas (Tablet war aus), geht es beim Stand vom Server weiter.
 * Jedes Gerät bleibt in seinem Abschnitt, bis dort alles zu sehen war und jemand auf „Weiter“ tippt.
 */
export class OnlineReferee implements Referee {
  game: number;
  leg: number;
  legs: Leg[];
  wind: Wind;
  lies: Lie[];
  players: Player[];
  readonly streaks = new Streaks();
  private view: GolfView;
  private shown: number;
  /** Eigener Schlag, den der Server noch nicht bestätigt hat */
  private sent: Report | null = null;
  /** Bis zu diesem Gruß ist hier alles angekommen. */
  private heard: number;
  private hellos: Greeting[] = [];
  private readonly send: (report: Report) => void;
  readonly greet: (emote: EmoteId) => void;
  constructor(view: GolfView, players: Player[], send: (report: Report) => void, greet: (emote: EmoteId) => void = () => {}) {
    this.view = view; this.players = players; this.send = send; this.greet = greet;
    this.heard = lastOf(view);
    this.game = view.game; this.leg = view.leg; this.legs = legsOf(view); this.wind = view.wind; this.lies = view.lies; this.shown = view.moves;
  }
  get mode(): Mode { return this.view.mode; }
  get card(): Result[][] { return this.view.card.slice(0, this.leg + 1); }
  get last(): boolean { return this.leg === this.legs.length - 1; }

  /** Neuer Stand vom Server. */
  update(view: GolfView, players: Player[]): void {
    this.players = players;
    const old = this.view;
    this.view = view;
    this.listen(view);
    if (view.game !== old.game) { this.sent = null; this.legs = legsOf(view); this.adopt(); return; }
    if (this.sent && view.moves >= this.sent.n) this.sent = null;
    if (this.sent || this.pending) return;
    if (view.leg === this.leg) { if (view.moves !== this.shown) this.adopt(); return; }
    // Der Server ist schon weiter: hier erst noch das Ende dieses Abschnitts zeigen
    if (this.lies.every((l) => l.over)) return;
    if (view.leg === this.leg + 1 && view.last) this.lies = view.last; else this.adopt();
  }
  /** Der Server hat den eigenen Schlag nicht angenommen: ab jetzt gilt wieder sein Stand. */
  reject(fresh = this.view): void {
    const { sent } = this;
    this.sent = null;
    // Nur die Antwort ging verloren, gezählt ist er
    if (sent && fresh.game === this.game && fresh.moves >= sent.n) { this.update(fresh, this.players); return; }
    this.view = fresh; this.adopt();
  }
  /** Weiter zum nächsten Abschnitt. Was die anderen dort schon geschlagen haben, wird noch gezeigt, solange es vorliegt. */
  advance(): void {
    const { view } = this, complete = view.moves === view.from || view.recent.some((m) => m.n === view.from + 1);
    if (view.leg !== this.leg + 1 || !complete) { this.adopt(); return; }
    this.leg = view.leg; this.wind = view.wind; this.shown = view.from;
    this.lies = this.lies.map(({ charge }) => startLie(this.legs[view.leg].spot, charge));
  }
  /** Neue Grüße der anderen merken. Der eigene war hier schon zu sehen. */
  private listen(view: GolfView): void {
    const fresh = view.emotes.filter(({ n, seat }) => n > this.heard && !this.players[seat]?.mine);
    this.hellos.push(...fresh);
    this.heard = lastOf(view);
  }
  greetings(): Greeting[] { return this.hellos.splice(0); }
  private adopt(): void {
    const { game, leg, wind, lies, moves } = this.view;
    this.game = game; this.leg = leg; this.wind = wind; this.lies = lies; this.shown = moves;
  }
  private get pending(): Move | undefined { return this.view.recent.find((m) => m.n === this.shown + 1 && m.leg === this.leg); }

  next(): number | 'done' | null {
    if (this.sent) return null;
    if (this.pending) return this.pending.seat;
    return this.view.finished || this.view.leg !== this.leg ? 'done' : this.view.order.indexOf(this.view.turnId!);
  }
  struck(seat: number, stroke: Stroke, lie: Lie): void {
    this.sent = { type: 'stroke', n: ++this.shown, stroke, lie };
    this.lies = this.lies.with(seat, lie);
    this.send(this.sent);
  }
  incoming(): Shown | null {
    const move = this.sent ? undefined : this.pending;
    if (!move) return null;
    this.shown = move.n;
    this.lies = this.lies.with(move.seat, move.lie);
    return move;
  }
}
