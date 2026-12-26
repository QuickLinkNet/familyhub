import { paletteAccent } from './paletteAccent';

/**
 * Kräftige Fassungen der Mitgliederfarben für Flammen und Balken im Heimkino.
 * Die gedeckten Avatarfarben sind nebeneinander zu ähnlich (Spec 24 §13).
 */
const strong: Record<string, { light: string; dark: string }> = {
  clay: { light: '#c4693f', dark: '#cf7a4e' },
  plum: { light: '#80549c', dark: '#a87fd0' },
  sage: { light: '#2f8f58', dark: '#4fae74' },
  dove: { light: '#2a74bd', dark: '#5b9be0' },
  butter: { light: '#b08217', dark: '#bd8f2a' },
  rose: { light: '#c8415f', dark: '#dd6a85' },
};
/** Auf Farbenblindheit, Abstand und Kontrast geprüfte Paare, hell und dunkel. Alles andere wird zu Ton und Pflaume. */
const safePairs = new Set(['clay-plum', 'clay-dove', 'plum-sage', 'plum-butter', 'sage-dove', 'dove-butter', 'dove-rose', 'butter-rose']);
const warmFirst = ['clay', 'rose', 'butter', 'stone', 'teal', 'sage', 'dove', 'plum'];

interface Person { id: string; color: string }

/** Welcher Ton zu wem gehört. Hängt nie davon ab, wer gerade zuschaut. */
export function duoTones(one: Person, two?: Person): [string, string] {
  const toneOf = (person: Person) => paletteAccent(person.color).id;
  const own = toneOf(one);
  if (!two) return [strong[own] ? own : 'clay', 'plum'];
  const other = toneOf(two);
  if (safePairs.has(`${own}-${other}`) || safePairs.has(`${other}-${own}`)) return [own, other];
  const warmth = warmFirst.indexOf(own) - warmFirst.indexOf(other);
  return warmth < 0 || (warmth === 0 && one.id < two.id) ? ['clay', 'plum'] : ['plum', 'clay'];
}

/** Als `--duo-*` für die Styles. `one` ist immer die eigene Seite. */
export function duoCss(one: Person, two?: Person): Record<string, string> {
  const [own, other] = duoTones(one, two);
  return { '--duo-one-light': strong[own].light, '--duo-one-dark': strong[own].dark, '--duo-two-light': strong[other].light, '--duo-two-dark': strong[other].dark };
}
