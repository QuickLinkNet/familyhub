import { FACES } from '../golfer/faces';
import type { Grade } from '../model/aiming';
import type { Spot } from '../model/course';
import { PAR } from '../model/course';
import type { Wind } from '../model/flight';
import type { Round } from '../model/round';
import type { Player } from '../play/referee';
import s from './hud.module.css';
import { badges, hudMarkup, mapPoint, safe } from './markup';

export type Phase = 'aim' | 'swing' | 'fly' | 'rest' | 'done';

/** Die Anzeige über der Bahn. Nur diese Klasse fasst ihre Elemente an, der Rest des Spiels sagt, was zu sehen ist. */
export class Hud {
  readonly root = document.createElement('div');
  private readonly needleEl: Element;
  private readonly map: Element;
  constructor(host: HTMLElement, picture: string) {
    this.root.className = s.hud;
    this.root.innerHTML = hudMarkup(picture);
    host.append(this.root);
    this.needleEl = this.root.querySelector(`.${s.swing} g`)!;
    this.map = this.root.querySelector(`.${s.map} g`)!;
  }
  /** Element nach seinem Namen in `hud.module.css`, auf Wunsch etwas darin. */
  $<T extends Element = HTMLElement>(name: string, inside = ''): T { return this.root.querySelector<T>(`.${s[name]} ${inside}`)!; }

  phase(phase: Phase): void { this.root.dataset.phase = phase; }
  mode(mode: string): void { this.root.dataset.mode = mode; }
  cut(on: boolean): void { this.root.toggleAttribute('data-cut', on); }
  needle(angle: number): void { this.needleEl.setAttribute('transform', `rotate(${angle.toFixed(2)} 300 326)`); }

  players(players: Player[]): void { this.$('players').innerHTML = badges(players); }
  /** Wer ist dran? Ist es jemand an einem anderen Gerät, macht die Bedienung Platz. */
  turn(players: Player[], seat: number): void {
    this.$('players').querySelectorAll('li').forEach((li, i) => li.classList.toggle(s.now, i === seat));
    const player = players[seat], box = this.$('turn');
    this.root.toggleAttribute('data-watch', !player.mine);
    box.hidden = player.mine;
    if (!player.mine) box.innerHTML = `<img src="${FACES[player.who]}" alt=""/><span>${safe(player.name)} ist dran</span>`;
  }
  score(seat: number, strokes: number): void { const b = this.$('players').children[seat]?.querySelector('b'); if (b) b.textContent = `${strokes}`; }
  /** Zählt mit: der wievielte Schlag, und wo die Bälle auf der Karte liegen. */
  lie({ strokes, ball }: Round, others: { spot: Spot; color: string }[]): void {
    const dot = this.$('mapBall'), [x, y] = mapPoint(ball.x, ball.z);
    this.$('hole', 'span').textContent = `Par ${PAR}, ${strokes + 1}. Schlag`;
    dot.setAttribute('cx', `${x}`); dot.setAttribute('cy', `${y}`);
    this.map.innerHTML = others.map(({ spot, color }) => { const [cx, cy] = mapPoint(spot.x, spot.z); return `<circle cx="${cx}" cy="${cy}" r="2.6" fill="${safe(color)}" class="${s.mapOther}"/>`; }).join('');
  }
  wind({ x, z }: Wind): void {
    this.$('wind', 'g').setAttribute('transform', `rotate(${((Math.atan2(x, -z) * 180) / Math.PI).toFixed(0)})`);
    this.$('wind', 'b').textContent = `${Math.round(Math.hypot(x, z))}`;
  }
  /** Großes Wort in der Mitte, verschwindet von selbst. */
  pop(text: string, grade: Grade | 'call'): void { const el = this.$('pop'); el.className = `${s.pop} ${s[grade]}`; el.innerHTML = `<b>${text}</b>`; }
  result(title: string, text = ''): void { this.$('result').innerHTML = `<b>${title}</b>${text && `<span>${text}</span>`}`; }
}
