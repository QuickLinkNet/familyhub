import type { Aiming } from '../model/aiming';
import { TRICKS } from '../model/boost';
import type { Boost } from '../model/boost';
import { ITEMS } from '../model/items';
import type { ItemId } from '../model/items';
import type { Bag } from '../play/bag';
import type { Sound } from '../sound/sound';
import type { Hud } from './hud';

/** Auswahlfelder über den Knöpfen rechts: Drall, Turbo und Helfer. Es ist immer höchstens eines offen. */
export class Extras {
  private readonly pads: Record<'spin' | 'turbo' | 'items', HTMLElement>;
  private readonly hud: Hud;
  private readonly bag: Bag;
  private readonly state: () => Aiming;
  /** `boost`: was beim Wählen von Turbo passiert, das entscheidet das Spiel. */
  constructor(hud: Hud, sound: Sound, bag: Bag, state: () => Aiming, free: () => boolean, boost: (boost: Boost) => void, signal: AbortSignal) {
    this.hud = hud; this.bag = bag; this.state = state;
    this.pads = { spin: hud.$('spinPad'), turbo: hud.$('turboPad'), items: hud.$('itemsPad') };
    for (const name of ['spin', 'turbo', 'items'] as const) hud.$(name).addEventListener('click', () => {
      if (!free()) return;
      const { hidden } = this.pads[name];
      this.close(); this.pads[name].hidden = !hidden;
      sound.play('pop', 0.5, 1.2);
    }, { signal });
    const pick = (pad: HTMLElement, choose: (key: string) => void) => pad.addEventListener('click', (e) => {
      const key = (e.target as Element).closest<HTMLElement>('[data-pick]')?.dataset.pick;
      if (!key || !free()) return;
      choose(key); this.close(); sound.play('aim', 0.7);
    }, { signal });
    pick(this.pads.turbo, (key) => boost(key as Boost));
    pick(this.pads.items, (key) => state().setItem(state().item === key ? '' : key as ItemId));
  }
  /** Liefert, ob etwas offen war. */
  close(): boolean { const pads = Object.values(this.pads), open = pads.some((pad) => !pad.hidden); for (const pad of pads) pad.hidden = true; return open; }

  show(): void {
    const { hud, bag } = this, state = this.state(), putting = state.mode === 'putt';
    hud.charge(state.charge);
    const [turbo, items] = [hud.$('turbo'), hud.$('items')];
    turbo.toggleAttribute('data-on', !!state.boost); items.toggleAttribute('data-on', !!state.item);
    hud.$('turbo', 'b').textContent = TRICKS[state.boost].cost ? TRICKS[state.boost].name : 'Turbo';
    hud.$('items', 'b').textContent = state.item ? ITEMS[state.item].name : 'Helfer';
    hud.$('items', 'i').textContent = state.item ? ITEMS[state.item].icon : '🎒';
    for (const b of this.rows('turbo')) {
      const key = b.dataset.pick as Boost;
      b.disabled = !state.allows(key); b.toggleAttribute('data-on', state.boost === key);
    }
    let any = false;
    for (const b of this.rows('items')) {
      const key = b.dataset.pick as ItemId, count = bag.count(key);
      b.hidden = putting && !ITEMS[key].putt;
      b.disabled = count === 0; b.toggleAttribute('data-on', state.item === key);
      b.querySelector('small')!.textContent = `${count}×`;
      any ||= count > 0 && !b.hidden;
    }
    // Ein leerer Beutel braucht keinen Knopf
    items.hidden = !any;
  }
  private rows(name: 'turbo' | 'items') { return this.pads[name].querySelectorAll<HTMLButtonElement>('[data-pick]'); }
}
