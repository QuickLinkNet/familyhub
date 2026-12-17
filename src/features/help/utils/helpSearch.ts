import type { HelpTopic } from '../types/help';

const spelledOut: Record<string, string> = { ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss' };

/** Kleinbuchstaben, „ü“ wird „ue“. So findet „uebersicht“ auch „Übersicht“. */
export const plain = (text: string) => text.toLowerCase().replace(/[äöüß]/g, letter => spelledOut[letter]);

export function matches(topic: HelpTopic, query: string) {
  const wanted = plain(query.trim());
  return [topic.title, topic.summary, topic.action?.label ?? '', ...topic.steps.flatMap(step => [step.title, step.text])].some(text => plain(text).includes(wanted));
}

/** Teilt den Titel in davor, Treffer und danach. */
export function splitMatch(title: string, query: string): [string, string, string] | null {
  const wanted = plain(query.trim());
  if (!wanted) return null;
  const letters = [...title];
  const at = plain(title).indexOf(wanted);
  if (at < 0) return null;
  let position = 0;
  let from = -1;
  let to = letters.length;
  letters.forEach((letter, index) => {
    if (from < 0 && position + plain(letter).length > at) from = index;
    position += plain(letter).length;
    if (to === letters.length && position >= at + wanted.length) to = index + 1;
  });
  return [letters.slice(0, from).join(''), letters.slice(from, to).join(''), letters.slice(to).join('')];
}
