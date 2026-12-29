import type { Grade } from './aiming.ts';
import { FULL, GAIN, SLOT, TRICKS } from './boost.ts';
import type { Ground, Spot } from './course.ts';
import type { Course, Flight } from './flight.ts';
import { OUT, startLie } from './stroke.ts';
import type { Lie, Stroke } from './stroke.ts';

export interface Outcome { kind: 'holed' | 'lie' | 'penalty' | 'limit'; title: string; text: string }
const PLACE: Record<Ground, string> = { green: 'Auf dem Grün', fairway: 'Auf dem Fairway', rough: 'Im hohen Gras', tee: 'Am Abschlag', beach: 'Am Strand', bunker: 'Im Bunker', water: 'Platsch!' };

export const meters = (m: number) => (m < 10 ? m.toFixed(1).replace('.', ',') : `${Math.round(m)}`) + ' m';
export function nameOf(strokes: number, par: number, holed = true): string {
  if (!holed) return 'Weiter geht’s!';
  if (strokes === 1) return 'Hole-in-one!';
  return { '-2': 'Eagle!', '-1': 'Birdie!', 0: 'Par!', 1: 'Bogey' }[strokes - par] ?? 'Geschafft!';
}
export const starsOf = (strokes: number, par: number, holed = true) => (!holed ? 0 : strokes < par ? 3 : strokes === par ? 2 : 1);
/** Sterne für einen Abstand: unter fünf Metern gibt es alle drei. */
export const starsNear = (far: number) => (far < 5 ? 3 : far < 12 ? 2 : far < 25 ? 1 : 0);

/** Regeln einer Bahn, ohne Bild und Ton: Schläge zählen, Strafen, Turbo laden, wo es weitergeht. Läuft überall gleich. */
export class Round {
  strokes = 0;
  ball: Spot;
  over = false;
  holed = false;
  /** Nach einem Platscher zeigt die Zielhilfe zuerst den sicheren Weg. */
  careful = false;
  /** Turbo-Ladung */
  charge = 0;
  /** Gewerteter Abstand zur Fahne, sobald der Ball einmal geschlagen ist. */
  private mark = OUT;
  private readonly course: Course;
  /** So viele Schläge gibt es. Bei „Wer kommt am nächsten ran?“ genau einen. */
  private readonly limit: number;
  constructor(course: Course, spot: Spot, limit: number) { this.course = course; this.ball = { ...spot }; this.limit = limit; this.lie = startLie(spot); }
  get lie(): Lie { const { strokes, over, holed, careful, charge, mark } = this; return { ...this.ball, strokes, over, holed, careful, charge, far: mark }; }
  /** Stand übernehmen, zum Beispiel nach dem Neuladen oder vom Gerät der anderen. */
  set lie({ x, z, strokes, over, holed, careful, charge, far }: Lie) { this.ball = { x, z }; Object.assign(this, { strokes, over, holed, careful, charge, mark: far }); }
  get far(): number { const { pin } = this.course.hole; return Math.hypot(this.ball.x - pin.x, this.ball.z - pin.z); }
  /** Auf dem Grün und direkt daneben wird geputtet. */
  get putting(): boolean { const { x, z } = this.ball; return this.course.edge('green', x, z) > -1.5 && this.course.edge('bunker', x, z) < 0; }

  play(f: Flight, { boost, item }: Pick<Stroke, 'boost' | 'item'>, grade: Grade): Outcome {
    const { rest } = f, { limit } = this, gain = GAIN[grade];
    this.strokes++;
    this.charge = Math.max(0, Math.min(FULL, this.charge + (item === 'saft' ? SLOT : 0)) - TRICKS[boost].cost * SLOT);
    this.charge = Math.min(FULL, this.charge + (this.putting ? Math.ceil(gain / 2) : gain));
    if (f.holed) { this.over = this.holed = true; this.mark = 0; this.ball = { ...this.course.hole.pin }; return { kind: 'holed', title: 'Drin!', text: '' }; }
    const wet = rest.ground === 'water', wood = !wet && this.lost(rest);
    if (wet || wood) this.strokes++;
    if (wood) this.ball = this.clearing(rest);
    if (!wet && !wood) this.ball = { x: rest.x, z: rest.z };
    this.careful = wet;
    this.mark = wet || wood ? OUT : Math.min(OUT, this.far);
    if (this.strokes >= limit) {
      this.over = true; this.strokes = limit;
      if (limit > 1) return { kind: 'limit', title: 'Weiter geht’s!', text: `${limit} Schläge sind genug` };
      if (wet || wood) return { kind: 'penalty', title: wet ? PLACE.water : 'Im Wald', text: `zählt ${OUT} m` };
      return { kind: 'lie', title: meters(this.far), text: this.far > OUT ? `weit weg, zählt ${OUT} m` : 'bis zur Fahne' };
    }
    if (wet) return { kind: 'penalty', title: PLACE.water, text: '+1 Schlag, gleich noch einmal' };
    if (wood) return { kind: 'penalty', title: 'Im Wald', text: '+1 Schlag, weiter von der Wiese' };
    return { kind: 'lie', title: PLACE[rest.ground], text: `noch ${meters(this.far)} zur Fahne` };
  }
  /** Unter Bäumen oder weit abseits findet niemand mehr eine freie Schlagposition. */
  private lost({ x, z }: Spot): boolean {
    const { course: c } = this;
    return c.edge('green', x, z) < -1.5 && (this.wooded({ x, z }) > 1 || (c.edge('fairway', x, z) < -24 && c.edge('green', x, z) < -20));
  }
  /** Wie viele Bäume stehen direkt um diesen Punkt? Unter einer Krone zählt sofort als Wald. */
  private wooded({ x, z }: Spot): number {
    let n = this.course.crown(x, z) > 0 ? 9 : 0;
    for (let i = 0; i < 8; i++) if (this.course.crown(x + Math.cos(i * 0.785) * 3.5, z + Math.sin(i * 0.785) * 3.5) > 0) n++;
    return n;
  }
  /** Vom Fundort Richtung Bahn gehen, bis freie Wiese kommt. */
  private clearing(rest: Spot): Spot {
    const { course: c } = this, away = (p: Spot) => Math.hypot(p.x - rest.x, p.z - rest.z);
    const goal = c.hole.line.map(([x, z]) => ({ x, z })).reduce((a, b) => (away(b) < away(a) ? b : a)), far = away(goal);
    for (let d = 0; d < far; d += 0.5) {
      const p = { x: rest.x + ((goal.x - rest.x) * d) / far, z: rest.z + ((goal.z - rest.z) * d) / far };
      if (this.wooded(p) === 0 && c.edge('bunker', p.x, p.z) < -0.5 && (c.edge('fairway', p.x, p.z) > 0.8 || c.edge('green', p.x, p.z) > -4)) return p;
    }
    return goal;
  }
}
