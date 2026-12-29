import { TEE } from '../model/course';
import type { Spot } from '../model/course';
import type { Hole } from '../model/hole';
import s from './hud.module.css';

/** Die kleine Karte: rechnet Meter auf der Bahn in Bildpunkte der Karte um (100 mal 150). */
export class Chart {
  private readonly hole: Hole;
  constructor(hole: Hole) { this.hole = hole; }
  point({ x, z }: Spot): [number, number] {
    const { x0, x1, z0, z1 } = this.hole.map;
    return [+(((x - x0) / (x1 - x0)) * 100).toFixed(1), +(((z - z1) / (z0 - z1)) * 150).toFixed(1)];
  }
  line(path: [number, number, number][]): string { return path.filter((_, i) => i % 5 === 0 || i === path.length - 1).map(([x, , z]) => this.point({ x, z }).join(',')).join(' '); }
  markup(picture: string): string {
    const [px, py] = this.point(this.hole.pin), [tx, ty] = this.point(TEE);
    return `<div class="${s.map}"><div class="${s.mapCard}"><img src="${picture}" alt=""/><svg viewBox="0 0 100 150">
      <polyline class="${s.mapRoll}"/><polyline class="${s.mapDirect}"/><g></g>
      <circle cx="${tx}" cy="${ty}" r="3" class="${s.mapBall}"/><path d="M${px} ${py} v-11 l9 3.4 l-9 3.4" class="${s.mapFlag}"/></svg></div>
    <div class="${s.wind}"><svg viewBox="-50 -50 100 100"><g><path d="M0 -34 L22 8 L7 3 L7 30 L-7 30 L-7 3 L-22 8 Z"/></g></svg><span><b></b> m/s</span></div></div>`;
  }
}
