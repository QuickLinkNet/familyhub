import { PAR, PIN, TEE, WAY_LINE } from './course.ts';
import type { Ground, Spot } from './course.ts';
import type { Course, Flight } from './flight.ts';
import type { Lie } from './stroke.ts';

/** Danach wird der Ball aufgehoben: niemand soll an einer Bahn verzweifeln. */
export const LIMIT = 10;
export interface Outcome { kind: 'holed' | 'lie' | 'penalty' | 'limit'; title: string; text: string }
const PLACE: Record<Ground, string> = { green: 'Auf dem Grün', fairway: 'Auf dem Fairway', rough: 'Im hohen Gras', tee: 'Am Abschlag', beach: 'Am Strand', bunker: 'Im Bunker', water: 'Platsch!' };

export const meters = (m: number) => (m < 10 ? m.toFixed(1).replace('.', ',') : `${Math.round(m)}`) + ' m';
export function nameOf(strokes: number, holed = true): string {
  if (!holed) return 'Weiter geht’s!';
  if (strokes === 1) return 'Hole-in-one!';
  return { '-2': 'Eagle!', '-1': 'Birdie!', 0: 'Par!', 1: 'Bogey' }[strokes - PAR] ?? 'Geschafft!';
}
export const starsOf = (strokes: number, holed = true) => (!holed ? 0 : strokes < PAR ? 3 : strokes === PAR ? 2 : 1);

/** Regeln einer Bahn, ohne Bild und Ton: Schläge zählen, Strafen, wo es weitergeht. Läuft überall gleich. */
export class Round {
  strokes = 0;
  ball: Spot = { ...TEE };
  over = false;
  holed = false;
  /** Nach einem Platscher zeigt die Zielhilfe zuerst den sicheren Weg. */
  careful = false;
  private readonly course: Course;
  constructor(course: Course) { this.course = course; }
  get lie(): Lie { const { strokes, over, holed, careful } = this; return { ...this.ball, strokes, over, holed, careful }; }
  /** Stand übernehmen, zum Beispiel nach dem Neuladen oder vom Gerät der anderen. */
  set lie({ x, z, strokes, over, holed, careful }: Lie) { this.ball = { x, z }; Object.assign(this, { strokes, over, holed, careful }); }
  get far(): number { return Math.hypot(this.ball.x - PIN.x, this.ball.z - PIN.z); }
  /** Auf dem Grün und direkt daneben wird geputtet. */
  get putting(): boolean { const { x, z } = this.ball; return this.course.edge('green', x, z) > -1.5 && this.course.edge('bunker', x, z) < 0; }

  play(f: Flight): Outcome {
    const { rest } = f;
    this.strokes++;
    if (f.holed) { this.over = this.holed = true; this.ball = { ...PIN }; return { kind: 'holed', title: 'Drin!', text: '' }; }
    const wet = rest.ground === 'water', wood = !wet && this.lost(rest);
    if (wet || wood) this.strokes++;
    if (wood) this.ball = this.clearing(rest);
    if (!wet && !wood) this.ball = { x: rest.x, z: rest.z };
    this.careful = wet;
    if (this.strokes >= LIMIT) { this.over = true; this.strokes = LIMIT; return { kind: 'limit', title: 'Weiter geht’s!', text: `${LIMIT} Schläge sind genug` }; }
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
    const goal = WAY_LINE.map(([x, z]) => ({ x, z })).reduce((a, b) => (away(b) < away(a) ? b : a)), far = away(goal);
    for (let d = 0; d < far; d += 0.5) {
      const p = { x: rest.x + ((goal.x - rest.x) * d) / far, z: rest.z + ((goal.z - rest.z) * d) / far };
      if (this.wooded(p) === 0 && c.edge('bunker', p.x, p.z) < -0.5 && (c.edge('fairway', p.x, p.z) > 0.8 || c.edge('green', p.x, p.z) > -4)) return p;
    }
    return goal;
  }
}
