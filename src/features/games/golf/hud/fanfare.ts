import { TRICKS } from '../model/boost';
import type { Boost } from '../model/boost';
import s from './fanfare.module.css';

/** Kurz aufleuchten lassen. Wer ruhige Bilder eingestellt hat, sieht keinen Blitz. */
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Der große Auftritt über der Bahn: Lichtblitz, Figur im Bild, Filmstreifen bei der Wiederholung. */
export class Fanfare {
  private readonly root = document.createElement('div');
  private readonly host: HTMLElement;
  private readonly light: HTMLElement;
  private readonly cut: HTMLElement;
  private readonly film: HTMLElement;
  constructor(host: HTMLElement) {
    this.host = host;
    this.root.className = s.fanfare; this.root.dataset.fanfare = '';
    this.root.innerHTML = `<i class="${s.light}"></i>
      <div class="${s.cut}" hidden><div class="${s.band}"><i></i></div><span></span><b></b></div>
      <div class="${s.film}" hidden><b>Wiederholung</b></div>`;
    [this.light, this.cut, this.film] = this.root.children as unknown as HTMLElement[];
    this.cut.addEventListener('animationend', (e) => { if (e.target === this.cut) this.leave(); });
    // Hinter allen Schildern und Knöpfen, aber vor der Bahn
    host.prepend(this.root);
  }
  flash(): void { if (!calm()) this.light.animate([{ opacity: 0.95 }, { opacity: 0.5, offset: 0.3 }, { opacity: 0 }], { duration: 420, easing: 'ease-out' }); }
  /** Die Figur springt ins Bild und ruft ihren Spezialschlag aus. */
  enter(boost: Boost, figure: HTMLCanvasElement | undefined): void {
    const { cut } = this;
    cut.dataset.trick = boost;
    cut.querySelector('span')!.replaceChildren(...(figure ? [figure] : []));
    cut.querySelector('b')!.textContent = `${TRICKS[boost].name}!`;
    cut.hidden = true;
    // Ausgeblendet und neu eingeblendet: so beginnt die Bewegung jedes Mal von vorn
    void cut.offsetWidth;
    cut.hidden = false;
    this.stage(true);
  }
  leave(): void { this.cut.hidden = true; this.stage(false); }
  replay(on: boolean): void { this.film.hidden = !on; this.stage(on); }
  /** Vorhang auf: Knöpfe und Schilder verschwinden so lange (hud.module.css). */
  private stage(on: boolean): void { this.host.toggleAttribute('data-show', on); }
}
