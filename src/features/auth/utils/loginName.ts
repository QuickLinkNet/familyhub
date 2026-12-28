import type { AuthProfile } from '../types/auth';

const plain = (text: string) => text.trim().toLocaleLowerCase('de');

/** Die Person zu einem ganz ausgeschriebenen Namen. Groß- und Kleinschreibung ist egal. */
export const profileByName = (profiles: readonly AuthProfile[], text: string) =>
  profiles.find(profile => plain(profile.name) === plain(text)) ?? null;

/** Rest des Namens, sobald nur noch eine Person passt: „Jo“ ergibt „nas“. */
export function nameRest(profiles: readonly AuthProfile[], text: string) {
  const start = text.trimStart();
  if (plain(start) === '' || profileByName(profiles, start)) return '';
  const matches = profiles.filter(profile => profile.name.toLocaleLowerCase('de').startsWith(start.toLocaleLowerCase('de')));
  return matches.length === 1 ? matches[0].name.slice(start.length) : '';
}

/** Übernimmt den blass ergänzten Namen in seiner richtigen Schreibweise. */
export function completedName(profiles: readonly AuthProfile[], text: string) {
  const whole = text.trimStart() + nameRest(profiles, text);
  return profileByName(profiles, whole)?.name ?? text.trim();
}
