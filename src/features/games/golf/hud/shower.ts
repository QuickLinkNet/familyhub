import s from './shower.module.css';

/** Sekunden: Sprung aus dem Ball, Flug zum Bild der Person, Abstand zwischen zwei Münzen. */
const FLIGHT = 0.95, GAP = 0.05, STAY = 1.5;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Münzregen: aus dem Ball springen Münzen, fliegen zum Bild der Person, und dort steht kurz, wie viele es waren. */
export class Shower {
  private readonly root: HTMLElement;
  private readonly clink: (nth: number) => void;
  /** `clink`: eine Münze ist angekommen. */
  constructor(root: HTMLElement, clink: (nth: number) => void) { this.root = root; this.clink = clink; }
  /** `from` steht in Anteilen des Bildes, von links oben gezählt. */
  pay(coins: number, from: { x: number; y: number }, person: HTMLElement): void {
    if (calm()) { this.clink(0); this.total(coins, person); return; }
    const box = this.root.getBoundingClientRect(), to = person.getBoundingClientRect(), x = from.x * box.width, y = from.y * box.height, u = box.width / 100;
    const tx = to.left - box.left + to.width / 2, ty = to.top - box.top + to.height / 2, many = Math.min(12, Math.max(3, Math.round(coins / 2)));
    for (let i = 0; i < many; i++) {
      const coin = document.createElement('i'), turn = (i / many) * Math.PI * 2, wide = (4 + (i % 3) * 2.5) * u, ox = x + Math.cos(turn) * wide, oy = y - 5 * u + Math.sin(turn) * wide * 0.7;
      coin.className = s.coin;
      this.root.append(coin);
      const at = (px: number, py: number, size: number) => `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) scale(${size})`;
      const { finished } = coin.animate([
        { transform: at(x, y, 0.3), opacity: 0, easing: 'cubic-bezier(.1, .8, .3, 1)' },
        { transform: at(ox, oy, 1.15), opacity: 1, offset: 0.4, easing: 'cubic-bezier(.6, 0, .8, .4)' },
        { transform: at(tx, ty, 0.6), opacity: 1 },
      ], { duration: FLIGHT * 1000, delay: i * GAP * 1000, fill: 'forwards' });
      finished.then(() => { coin.remove(); this.clink(i); if (i === 0) this.total(coins, person); }, () => coin.remove());
    }
  }
  private total(coins: number, person: HTMLElement): void {
    const gain = document.createElement('i');
    gain.className = s.gain; gain.textContent = `+${coins}`;
    person.append(gain);
    window.setTimeout(() => gain.remove(), STAY * 1000);
  }
}
