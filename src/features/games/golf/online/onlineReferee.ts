import type { Wind } from '../model/flight.ts';
import type { Lie, Stroke } from '../model/stroke.ts';
import type { Player, Referee, Shown } from '../play/referee.ts';
import type { GolfView, Move } from './types.ts';

export interface Report { type: 'stroke'; n: number; stroke: Stroke; lie: Lie }

/**
 * Mehrere Geräte, eine Runde: der Server zählt, dieses Gerät spielt die Schläge der anderen nach. `shown` ist der
 * letzte Schlag, der hier zu sehen war. Fehlt dazwischen etwas (Tablet war aus), geht es beim Stand vom Server weiter.
 */
export class OnlineReferee implements Referee {
  game: number;
  wind: Wind;
  lies: Lie[];
  players: Player[];
  private view: GolfView;
  private shown: number;
  /** Eigener Schlag, den der Server noch nicht bestätigt hat */
  private sent: Report | null = null;
  private readonly send: (report: Report) => void;
  constructor(view: GolfView, players: Player[], send: (report: Report) => void) {
    this.view = view; this.players = players; this.send = send;
    this.game = view.game; this.wind = view.wind; this.lies = view.lies; this.shown = view.moves;
  }

  /** Neuer Stand vom Server. */
  update(view: GolfView, players: Player[]): void {
    this.players = players;
    const old = this.view;
    this.view = view;
    if (view.game !== old.game) { this.sent = null; this.adopt(); return; }
    if (this.sent && view.moves >= this.sent.n) this.sent = null;
    if (!this.sent && (view.moves < this.shown || (view.moves > this.shown && !this.pending))) this.adopt();
  }
  /** Der Server hat den eigenen Schlag nicht angenommen: ab jetzt gilt wieder sein Stand. */
  reject(fresh = this.view): void { this.sent = null; this.view = fresh; this.adopt(); }
  private adopt(): void {
    const { game, wind, lies, moves } = this.view;
    this.game = game; this.wind = wind; this.lies = lies; this.shown = moves;
  }
  private get pending(): Move | undefined { return this.view.recent.find((m) => m.n === this.shown + 1); }

  next(): number | 'done' | null {
    if (this.sent) return null;
    if (this.pending) return this.pending.seat;
    return this.view.finished ? 'done' : this.view.order.indexOf(this.view.turnId!);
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
