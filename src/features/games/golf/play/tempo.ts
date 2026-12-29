/**
 * Die Uhr des Spiels: Zeitlupe und kurzes Anhalten. Alles, was sich auf der Bahn bewegt, läuft nach ihr. So bleibt der
 * Ballflug auf jedem Gerät derselbe, er ist nur langsamer zu sehen.
 */
export class Tempo {
  private now = 1;
  private goal = 1;
  private left = 0;
  /** `seconds` lang (echte Zeit) nur `speed`-mal so schnell, danach läuft alles weich wieder an. 0 hält sofort an. */
  slow(seconds: number, speed: number): void {
    this.left = seconds; this.goal = speed;
    if (speed === 0) this.now = 0;
  }
  /** Echte Sekunden hinein, Spielsekunden heraus. */
  tick(dt: number): number {
    if (this.left > 0) this.left -= dt; else this.goal = 1;
    this.now += (this.goal - this.now) * (1 - Math.exp(-dt * (this.goal < this.now ? 20 : 9)));
    if (this.goal === 1 && this.now > 0.99) this.now = 1;
    return dt * this.now;
  }
}
