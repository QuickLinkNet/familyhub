import type { Stage } from '../world/stage';

/** Hält das Bild flüssig: ist das Gerät zu langsam, wird die Auflösung schrittweise kleiner. */
export class Pace {
  readonly times: number[] = [];
  private window: number[] = [];
  private calm = 0;
  ratio: number;
  private readonly stage: Stage;
  constructor(stage: Stage) { this.stage = stage; this.ratio = stage.renderer.getPixelRatio(); }
  note(ms: number, quiet: boolean): void {
    this.times.push(ms);
    if (this.times.length > 4000) this.times.splice(0, 2000);
    if (this.calm++ < 30) return;
    this.window.push(ms);
    if (this.window.length < 50) return;
    // Schon jedes fünfte späte Bild sieht man als Ruckeln
    const late = this.window.filter((x) => x > 21).length;
    this.window = [];
    if (late > 10 && this.ratio > 0.7 && quiet) { this.ratio = Math.max(0.7, this.ratio * 0.82); this.stage.setRatio(this.ratio); this.calm = 0; }
  }
}
