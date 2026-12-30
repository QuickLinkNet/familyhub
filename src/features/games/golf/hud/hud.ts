import { FACES } from '../golfer/faces';
import type { Grade } from '../model/aiming';
import { SLOT } from '../model/boost';
import type { Spot } from '../model/course';
import type { Wind } from '../model/flight';
import type { Hole } from '../model/hole';
import type { Round } from '../model/round';
import type { Beat, ProMeter, Style } from '../play/meter';
import type { Player, Referee } from '../play/referee';
import { Chart } from './chart';
import s from './hud.module.css';
import { badges, hudMarkup, onBar, safe } from './markup';
import { Shower } from './shower';

export type Phase = 'aim' | 'swing' | 'fly' | 'rest' | 'done';
/** Was der Knopf beim Profi-Schwung gerade tut, und was darüber steht. */
const TAPS: Record<Beat, [string, string]> = { idle: ['Start', 'Tippe zum Ausholen'], up: ['Kraft!', 'Tippe an der Marke'], back: ['Triff!', 'Tippe in der goldenen Zone'] };

/** Die Anzeige über der Bahn. Nur diese Klasse fasst ihre Elemente an, der Rest des Spiels sagt, was zu sehen ist. */
export class Hud {
  readonly root = document.createElement('div');
  readonly chart: Chart;
  private readonly shower: Shower;
  private readonly needleEl: Element;
  private readonly map: Element;
  private readonly hole: Hole;
  constructor(host: HTMLElement, hole: Hole, picture: string, clink: (nth: number) => void) {
    this.hole = hole; this.chart = new Chart(hole);
    this.root.className = s.hud;
    this.root.innerHTML = hudMarkup(hole, this.chart, picture);
    host.append(this.root);
    this.shower = new Shower(this.root, clink);
    this.needleEl = this.root.querySelector(`.${s.swing} g`)!;
    this.map = this.root.querySelector(`.${s.map} g`)!;
  }
  /** Element nach seinem Namen in `hud.module.css`, auf Wunsch etwas darin. */
  $<T extends Element = HTMLElement>(name: string, inside = ''): T { return this.root.querySelector<T>(`.${s[name]} ${inside}`)!; }

  phase(phase: Phase): void { this.root.dataset.phase = phase; }
  mode(mode: string): void { this.root.dataset.mode = mode; }
  style(style: Style): void { this.root.dataset.style = style; }
  cut(on: boolean): void { this.root.toggleAttribute('data-cut', on); }
  needle(angle: number): void { this.needleEl.setAttribute('transform', `rotate(${angle.toFixed(2)} 300 326)`); }

  /** Profi-Leiste: wo der Marker steht. */
  bar({ at, beat }: ProMeter): void { this.$('barMark').style.left = onBar(at); if (beat !== 'back') this.$('barFill').style.width = onBar(at); }
  /** Geplante Kraft als Marke auf der Leiste. */
  plan(power: number): void { if (this.root.dataset.beat !== 'back') this.$('barPlan').style.left = onBar(power); }
  beat(beat: Beat, style: Style, putting: boolean): void {
    const [label, hint] = TAPS[beat];
    this.root.dataset.beat = beat;
    this.$('hit', 'b').textContent = style === 'pro' ? label : 'Schlag';
    this.$('barHint').textContent = beat === 'idle' && putting ? 'Zwei Tipps: Start und Kraft' : hint;
    if (beat === 'idle') { this.$('barMark').style.left = onBar(0); this.$('barFill').style.width = onBar(0); }
  }
  /** Turbo-Balken: volle Felder leuchten, das nächste füllt sich. */
  charge(points: number): void {
    this.$('turbo').querySelectorAll<HTMLElement>('u').forEach((u, i) => { const k = Math.max(0, Math.min(1, points / SLOT - i)); u.style.width = `${k * 100}%`; u.toggleAttribute('data-full', k === 1); });
  }

  players(players: Player[]): void { this.$('players').innerHTML = badges(players); }
  /** Wer ist dran? Ist es jemand an einem anderen Gerät, macht die Bedienung Platz. */
  turn(players: Player[], seat: number): void {
    this.$('players').querySelectorAll('li').forEach((li, i) => li.classList.toggle(s.now, i === seat));
    const player = players[seat], box = this.$('turn');
    this.root.toggleAttribute('data-watch', !player.mine);
    box.hidden = player.mine;
    if (!player.mine) box.innerHTML = `<img src="${FACES[player.who]}" alt=""/><span>${safe(player.name)} ist dran</span>`;
  }
  score(seat: number, text: string): void { const b = this.$('players').children[seat]?.querySelector('b'); if (b) b.textContent = text; }
  /** Zählt mit: der wievielte Schlag, und wo die Bälle auf der Karte liegen. */
  lie({ strokes, ball }: Round, others: { spot: Spot; color: string }[], { mode, leg, legs }: Referee): void {
    const dot = this.$('mapBall'), [x, y] = this.chart.point(ball);
    this.$('hole', 'span').textContent = mode === 'near' ? `Nah ran, Ball ${leg + 1} von ${legs.length}` : `Par ${this.hole.par}, ${strokes + 1}. Schlag`;
    dot.setAttribute('cx', `${x}`); dot.setAttribute('cy', `${y}`);
    this.map.innerHTML = others.map(({ spot, color }) => { const [cx, cy] = this.chart.point(spot); return `<circle cx="${cx}" cy="${cy}" r="2.6" fill="${safe(color)}" class="${s.mapOther}"/>`; }).join('');
  }
  /** Der Pfeil zeigt, wohin der Wind aus Sicht der Figur bläst: nach oben heißt Rückenwind. `exact`: mit Nachkommastelle. */
  wind({ x, z }: Wind, aim: number, exact: boolean): void {
    const force = Math.hypot(x, z);
    this.$('wind', 'g').setAttribute('transform', `rotate(${(((Math.atan2(x, -z) - aim) * 180) / Math.PI).toFixed(0)})`);
    this.$('wind', 'b').textContent = exact ? force.toFixed(1).replace('.', ',') : `${Math.round(force)}`;
  }
  /** Großes Wort in der Mitte, verschwindet von selbst. `run`: Länge der Serie, ab drei wird es feurig. */
  pop(text: string, grade: Grade | 'call' | 'feat', small = '', run = 0): void { const el = this.$('pop'); el.className = `${s.pop} ${s[grade]}`; el.toggleAttribute('data-hot', run > 2); el.innerHTML = `<div><b>${text}</b>${small && `<span>${small}</span>`}</div>`; }
  /** Münzen fliegen vom Ball zum Bild der Person. */
  pay(seat: number, coins: number, from: { x: number; y: number }): void { const li = this.$('players').children[seat] as HTMLElement | undefined; if (li) this.shower.pay(coins, from, li); }
  hush(): void { this.$('pop').replaceChildren(); }
  /** Gruß am Bild der Person, verschwindet von selbst. */
  greet(seat: number, icon: string): void {
    const li = this.$('players').children[seat], bubble = document.createElement('em');
    if (!li) return;
    li.querySelector('em')?.remove();
    bubble.className = s.hello; bubble.textContent = icon;
    li.append(bubble);
    window.setTimeout(() => bubble.remove(), 2600);
  }
  /** Läuft gerade eine Serie, steht sie am Bild der Person. */
  streak(seat: number, run: number): void { const li = this.$('players').children[seat] as HTMLElement | undefined; if (li) { if (run > 1) li.dataset.run = `${run}`; else delete li.dataset.run; } }
  result(title: string, text = ''): void { this.$('result').innerHTML = `<b>${title}</b>${text && `<span>${text}</span>`}`; }
}
