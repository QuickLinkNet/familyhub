import { EMOTE_IDS, EMOTES } from '../model/emotes';
import type { EmoteId } from '../model/emotes';
import s from './emotes.module.css';

/** Kurze Pause zwischen zwei Grüßen, sonst flackert es bei den anderen nur noch. */
const REST = 1500;

/** Grüßen in der Online-Runde: ein Knopf, darüber klappen fünf Gesichter auf. Geht auch, wenn andere dran sind. */
export function addEmotes(root: HTMLElement, send: (emote: EmoteId) => void): void {
  const box = document.createElement('div'), list = document.createElement('div'), button = document.createElement('button');
  box.className = s.emotes; list.className = s.list; list.hidden = true;
  button.type = 'button'; button.textContent = '😀'; button.setAttribute('aria-label', 'Grüßen');
  const open = (on: boolean) => { list.hidden = !on; button.setAttribute('aria-expanded', `${on}`); };
  open(false);
  for (const id of EMOTE_IDS) {
    const face = document.createElement('button');
    face.type = 'button'; face.textContent = EMOTES[id].icon; face.setAttribute('aria-label', EMOTES[id].name);
    face.addEventListener('click', () => {
      open(false); send(id);
      button.disabled = true; window.setTimeout(() => { button.disabled = false; }, REST);
    });
    list.append(face);
  }
  button.addEventListener('click', () => open(list.hidden));
  box.append(button, list); root.append(box);
}
