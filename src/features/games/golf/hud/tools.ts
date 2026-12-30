import type { Style } from '../play/meter';
import type { Loudness, Sound } from '../sound/sound';
import type { Stage } from '../world/stage';
import s from './hud.module.css';

const icon = (inner: string) => `<svg viewBox="0 0 48 48" aria-hidden="true">${inner}</svg>`;
const rays = Array.from({ length: 8 }, (_, i) => `<path d="M24 5 v5" transform="rotate(${i * 45} 24 24)" class="${s.line}"/>`).join('');
const ICON = {
  back: icon(`<path d="M27 11 L14 24 L27 37 M15 24 H38" class="${s.line}"/>`),
  sun: icon(`<circle cx="24" cy="24" r="8.5" class="${s.gold}"/>${rays}`),
  moon: icon(`<path d="M31 7 A18 18 0 1 0 41 31 A15 15 0 0 1 31 7Z" class="${s.gold}"/><path d="M35 13 l1.6 3.6 3.6 1.6 -3.6 1.6 -1.6 3.6 -1.6 -3.6 -3.6 -1.6 3.6 -1.6Z" class="${s.ink}"/>`),
};
const speaker = `<path d="M7 19 h7 l10 -8 v26 l-10 -8 h-7Z" class="${s.ink}"/>`;
const SOUND: Record<Loudness, string> = {
  alles: icon(`${speaker}<path d="M33 31 V14 l8 -2 V28" class="${s.line}"/><circle cx="30.6" cy="31.5" r="3.2" class="${s.gold}"/><circle cx="38.6" cy="28.5" r="3.2" class="${s.gold}"/>`),
  'ohne Musik': icon(`${speaker}<path d="M30 18 a8.5 8.5 0 0 1 0 12 M35 13 a15.5 15.5 0 0 1 0 22" class="${s.line}"/>`),
  aus: icon(`${speaker}<path d="M31 19 l10 10 M41 19 l-10 10" class="${s.line} ${s.red}"/>`),
};

/** Zielhilfe: ein Bogen, der im Ziel endet. Ohne Hilfe ist er durchgestrichen. */
const aid = (on: boolean) => icon(`<path d="M7 38 Q20 4 36 29" class="${s.line}"/><circle cx="37" cy="36" r="6" class="${s.gold}"/>${on ? '' : `<path d="M9 9 L40 42" class="${s.line} ${s.red}"/>`}`);
/** Der Schwung als Zahl der Tipps: einer für alle, drei für Profis. */
const taps = (n: number) => icon(`<text x="24" y="33" text-anchor="middle" class="${s.digit}">${n}×</text>`);
export interface Swinger { style: Style; setStyle: (style: Style) => void; help: boolean; setHelp: (on: boolean) => void }

/** Runde Knöpfe: zurück, Tageszeit, Ton, Schwung und Zielhilfe. */
export function addTools(root: HTMLElement, stage: Stage, sound: Sound, swinger: Swinger, onBack: () => void): void {
  const box = document.createElement('div'), hint = document.createElement('span');
  box.className = s.tools; hint.className = s.hint;
  hint.setAttribute('role', 'status');
  const button = (tap: () => void) => { const b = document.createElement('button'); b.type = 'button'; b.addEventListener('click', tap); box.append(b); return b; };
  let timer = 0;
  const say = (text: string, ms = 1300) => { hint.textContent = text; hint.classList.add(s.on); clearTimeout(timer); timer = window.setTimeout(() => hint.classList.remove(s.on), ms); };
  const back = button(onBack);
  const time = button(() => {
    const evening = !stage.clock.evening;
    stage.clock.go(evening); sound.evening = evening; sound.play(evening ? 'evening' : 'morning', 0.6);
    say(evening ? 'Abend' : 'Tag'); show();
  });
  const loud = button(() => { const level = sound.toggle(); say(level === 'alles' ? 'Ton an' : level === 'aus' ? 'Ton aus' : 'Ohne Musik'); sound.play('pop', 0.5); show(); });
  const swing = button(() => {
    const pro = swinger.style === 'easy';
    swinger.setStyle(pro ? 'pro' : 'easy'); sound.play('pop', 0.6);
    say(pro ? 'Profi-Schwung: Start, Kraft, Treffen' : 'Einfacher Schwung: ein Tipp', 2600); show();
  });
  const help = button(() => {
    swinger.setHelp(!swinger.help); sound.play('pop', 0.6);
    say(swinger.help ? 'Mit Zielhilfe' : 'Ohne Zielhilfe: Wind und Gefälle schätzt du, Münzen zählen doppelt', swinger.help ? 1300 : 3600); show();
  });
  const show = () => {
    help.innerHTML = aid(swinger.help); help.setAttribute('aria-label', swinger.help ? 'Zielhilfe ausschalten' : 'Zielhilfe einschalten');
    const pro = swinger.style === 'pro';
    swing.innerHTML = taps(pro ? 3 : 1); swing.setAttribute('aria-label', pro ? 'Profi-Schwung mit drei Tipps, auf einfach wechseln' : 'Einfacher Schwung, auf Profi wechseln');
    const { evening } = stage.clock;
    time.innerHTML = evening ? ICON.sun : ICON.moon; time.setAttribute('aria-label', evening ? 'Auf Tag stellen' : 'Auf Abend stellen');
    loud.innerHTML = SOUND[sound.level]; loud.setAttribute('aria-label', `Ton: ${sound.level}`);
  };
  back.innerHTML = ICON.back; back.setAttribute('aria-label', 'Zurück');
  box.append(hint); root.append(box);
  show();
}
