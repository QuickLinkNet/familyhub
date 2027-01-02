import { addDays, daysBetween, formatDay, localDate, parseDay } from './dates.ts';

/** Die sieben Tage einer Woche ab Montag. */
export const weekDays = (weekStart: string) => Array.from({ length: 7 }, (_, index) => localDate(addDays(parseDay(weekStart), index)));

/** „14. bis 20. Dezember“, über den Monatswechsel „28. Dezember bis 3. Januar“. `short` kürzt den Monat. */
export function weekRange(weekStart: string, short = false) {
  const end = weekDays(weekStart)[6];
  const sameMonth = weekStart.slice(0, 7) === end.slice(0, 7);
  const month = short ? 'short' : 'long';
  const start = sameMonth ? `${formatDay(weekStart, { day: 'numeric' })}.` : formatDay(weekStart, { day: 'numeric', month });
  return `${start} bis ${formatDay(end, { day: 'numeric', month })}`;
}

export function weekDistance(weekStart: string, today: string) {
  const weeks = Math.floor(daysBetween(weekStart, today) / 7);
  if (weeks === 0) return 'Diese Woche';
  if (weeks < 0) return weeks === -1 ? 'Nächste Woche' : `In ${-weeks} Wochen`;
  return weeks === 1 ? 'Letzte Woche' : `Vor ${weeks} Wochen`;
}
