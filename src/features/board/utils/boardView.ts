import { addDays, daysBetween, formatDay, localDate, parseDay } from '../../../utils/dates';
import { dayFlow } from '../constants/cardGroups';
import type { BoardCard } from '../types/board';
import { cellMagnets, type BoardContext } from './boardCells';

export const weekDays = (weekStart: string) => Array.from({ length: 7 }, (_, index) => localDate(addDays(parseDay(weekStart), index)));

const flowRank = (card: BoardCard) => dayFlow.indexOf(card.group);

/** „Das machen wir“ und „Darauf achten wir“, nur Karten der gezeigten Kinder. */
export function boardSections(cards: BoardCard[], { kids, marks }: Pick<BoardContext, 'kids' | 'marks'>, everyone: boolean) {
  const shown = cards.filter(card => everyone || kids.some(kid => card.members.some(member => member.memberId === kid.id) || [...marks].some(id => id.startsWith(`${card.id}|${kid.id}|`))));
  const sorted = [...shown].sort((a, b) => flowRank(a) - flowRank(b));
  return { tasks: sorted.filter(card => card.kind === 'TASK'), rules: sorted.filter(card => card.kind === 'RULE') };
}

/** Handy: heute Offenes zuerst, dann Geschafftes, dann was heute nicht dran ist. Ein frisch gesetzter Magnet bleibt noch stehen. */
export function openFirst(cards: BoardCard[], context: BoardContext, freshId: string | null) {
  const rank = (card: BoardCard) => {
    if (freshId?.startsWith(card.id)) return 0;
    const states = cellMagnets(card, context.today, context).map(magnet => magnet.state);
    return states.includes('open') ? 0 : states.length ? 1 : 2;
  };
  return [...cards].sort((a, b) => rank(a) - rank(b));
}

/** „Woche 14. bis 20. Dezember“, über den Monatswechsel „Woche 28. Dezember bis 3. Januar“. `short` lässt „Woche“ weg und kürzt den Monat. */
export function weekLabel(weekStart: string, short = false) {
  const end = weekDays(weekStart)[6];
  const sameMonth = weekStart.slice(0, 7) === end.slice(0, 7);
  const month = short ? 'short' : 'long';
  const start = sameMonth ? `${formatDay(weekStart, { day: 'numeric' })}.` : formatDay(weekStart, { day: 'numeric', month });
  return `${short ? '' : 'Woche '}${start} bis ${formatDay(end, { day: 'numeric', month })}`;
}

export function weekDistance(weekStart: string, today: string) {
  const weeks = Math.floor(daysBetween(weekStart, today) / 7);
  return weeks <= 0 ? 'Diese Woche' : weeks === 1 ? 'Letzte Woche' : `Vor ${weeks} Wochen`;
}

/** Magnete hängen nie ganz gerade. Der Winkel bleibt für jedes Feld gleich. */
export const magnetTilt = (seed: string) => ([...seed].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) % 997, 7) % 23) - 11;

/** „Paul“, „Paul und Lina“, „Paul, Lina und Ida“. */
export const nameList = (names: string[]) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} und ${names[names.length - 1]}`);
