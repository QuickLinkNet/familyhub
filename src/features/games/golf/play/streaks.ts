import type { Grade } from '../model/aiming.ts';

/** Mehr Münzen gibt ein Treffer in einer Serie nicht (GolfCareerService::COMBO_COINS). */
export const COMBO_COINS = 5;

/** Wie oft jemand hintereinander perfekt getroffen hat. Gilt über alle Bahnen einer Runde, auch beim Putten. */
export class Streaks {
  private readonly runs = new Map<string, number>();
  of(id: string): number { return this.runs.get(id) ?? 0; }
  /** Einen Schlag mitzählen. Liefert die Länge der Serie. */
  add(id: string, grade: Grade): number {
    const run = grade === 'perfect' ? this.of(id) + 1 : 0;
    this.runs.set(id, run);
    return run;
  }
  reset(): void { this.runs.clear(); }
}
/** Münzen für diesen Treffer: ab dem zweiten hintereinander, mit jedem weiteren mehr. */
export const bonusOf = (run: number) => (run < 2 ? 0 : Math.min(COMBO_COINS, run));
