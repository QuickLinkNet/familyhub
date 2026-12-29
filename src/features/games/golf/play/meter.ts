import { missOf, SWEEP } from '../model/aiming.ts';
import type { Aiming, Grade } from '../model/aiming.ts';

/** Ein getroffener Ball: wie weit daneben, und beim Profi-Schwung auch die Note für die Kraft. */
export interface Swung { miss: number; grade?: Grade }
export type Style = 'easy' | 'pro';
/** `idle`: noch nichts getippt, `up`: Kraft läuft hoch, `back`: der Marker kommt zurück. */
export type Beat = 'idle' | 'up' | 'back';

/** So weit ragt die Leiste links über den Treffpunkt hinaus. */
export const LATE = 0.15;
/** Rechnet die Leiste in Zeigergrad um, damit beide Schwünge gleich große Zonen haben. */
export const DEGREES = 150;
/** Volle Leiste je Sekunde und Tempo der Treffzone. */
const PACE = { shot: 0.36, putt: 0.32 };

/** Ein Tipp: der Zeiger pendelt, die goldene Mitte trifft genau. */
export class EasyMeter {
  needle = 0;
  private beat = 0;
  reset(): void { this.beat = this.needle = 0; }
  tick(dt: number, state: Aiming): void { this.beat += dt * state.risk.speed; this.needle = Math.sin(this.beat) * SWEEP; }
  tap(state: Aiming): Swung { return { miss: missOf(state.risk, this.needle) }; }
}

/** Drei Tipps: Start, Kraft, Treffen. Beim Putten genügen zwei, dort zählt nur die Kraft. */
export class ProMeter {
  beat: Beat = 'idle';
  /** Ort des Markers: 0 ist der Ball, 1 volle Kraft. */
  at = 0;
  /** Die geplante Kraft vom Zielen, als Marke auf der Leiste. */
  plan = 0;
  reset(): void { this.beat = 'idle'; this.at = 0; }
  /** Liefert `false`, wenn der Schwung verfallen ist. */
  tick(dt: number, state: Aiming): boolean {
    if (this.beat === 'idle') { this.plan = state.shot.power; return true; }
    const pace = dt * PACE[state.mode] * state.risk.speed;
    if (this.beat === 'up') {
      this.at += pace;
      if (this.at < 1) return true;
      // Nicht getippt: volle Kraft, das ist am schwersten zu treffen
      this.at = 1; this.swing(state);
      return true;
    }
    this.at -= pace * 1.05;
    if (this.at > -LATE) return true;
    this.reset(); state.setPower(this.plan);
    return false;
  }
  private swing(state: Aiming): void { state.setPower(this.at); this.beat = 'back'; }
  /** `null`, solange der Schwung noch nicht fertig ist. */
  tap(state: Aiming): Swung | null {
    if (this.beat === 'idle') { this.beat = 'up'; this.at = 0; return null; }
    if (this.beat === 'up') {
      if (this.at < 0.04) return null;
      this.swing(state);
      const off = Math.abs(this.at - this.plan);
      return state.mode === 'putt' ? { miss: 0, grade: off < 0.02 ? 'perfect' : off < 0.06 ? 'good' : 'off' } : null;
    }
    // Weit vor der Zone getippt: das war kein Treffer, sondern ein Versehen
    if (this.at * DEGREES > SWEEP) return null;
    return { miss: missOf(state.risk, this.at * DEGREES) };
  }
}

const KEY = 'familyhub-golf-swing';
export const storedStyle = (): Style => { try { return localStorage.getItem(KEY) === 'pro' ? 'pro' : 'easy'; } catch { return 'easy'; } };
export const storeStyle = (style: Style): void => { try { localStorage.setItem(KEY, style); } catch { /* Gilt dann nur bis zum Schließen. */ } };
