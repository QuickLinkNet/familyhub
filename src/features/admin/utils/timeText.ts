import { daysBetween, formatDay, localDate } from '../../../utils/dates';

const minute = 60_000;
const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

export const minutesSince = (value: string, now: Date) => Math.max(0, Math.floor((now.getTime() - new Date(value).getTime()) / minute));
export const daysSince = (value: string, now: Date) => Math.max(0, daysBetween(localDate(new Date(value)), localDate(now)));

/** Dauer wie „4 Minuten“, kurz „4 Min.“. */
export function duration(value: string, now: Date, short = false) {
  const minutes = minutesSince(value, now);
  if (minutes < 60) return short ? `${Math.max(1, minutes)} Min.` : plural(Math.max(1, minutes), 'Minute', 'Minuten');
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return short ? `${hours} Std.` : plural(hours, 'Stunde', 'Stunden');
  return plural(Math.floor(hours / 24), 'Tag', 'Tagen');
}

export const ago = (value: string, now: Date, short = false) => (minutesSince(value, now) < 1 ? 'gerade eben' : `vor ${duration(value, now, short)}`);

/** „Gestern, 20:15“, „11. Dezember, 09:03“, aus einem anderen Jahr mit Jahreszahl. */
export function momentLabel(value: string, now: Date) {
  const moment = new Date(value);
  const age = daysSince(value, now);
  const day = age === 0 ? 'Heute' : age === 1 ? 'Gestern' : formatDay(moment, { day: 'numeric', month: 'long', ...(moment.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' }) });
  return `${day}, ${formatDay(moment, { hour: '2-digit', minute: '2-digit' })}`;
}

/** „von heute“, „von gestern“, „von vor 3 Tagen“. */
export function ageLabel(value: string, now: Date) {
  const days = daysSince(value, now);
  return days === 0 ? 'von heute' : days === 1 ? 'von gestern' : `von vor ${days} Tagen`;
}
