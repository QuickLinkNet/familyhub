import { addDays, formatDay, localDate } from '../../../utils/dates';
import { mealMeta, mealTypes } from '../../meals/constants/meals';
import type { MealPlanEntry, MealType } from '../../meals/types/meal';
import type { MealSlot } from '../types/poll';

/** Ab dieser Uhrzeit ist die Mahlzeit für heute gegessen. */
const doneAt: Record<MealType, number> = { BREAKFAST: 11, LUNCH: 15, DINNER: 21 };
export const slotDays = 7;

/** Alle freien Mahlzeiten der nächsten Tage, die früheste zuerst. */
export function freeSlots(entries: Pick<MealPlanEntry, 'date' | 'mealType'>[], now: Date): MealSlot[] {
  const today = localDate(now);
  return Array.from({ length: slotDays }, (_, day) => localDate(addDays(now, day))).flatMap(date => mealTypes
    .filter(mealType => !entries.some(entry => entry.date === date && entry.mealType === mealType) && (date !== today || now.getHours() < doneAt[mealType]))
    .map(mealType => ({ date, mealType })));
}

/** Gekocht wird meist abends, deshalb schlägt FamilyHub zuerst ein Abendessen vor. */
export const suggestedSlot = (slots: MealSlot[]): MealSlot | undefined => slots.find(slot => slot.mealType === 'DINNER') ?? slots[0];

/** „heute“, „morgen“ oder „Sonntag“. */
export function dayName(date: string, now: Date) {
  if (date === localDate(now)) return 'heute';
  if (date === localDate(addDays(now, 1))) return 'morgen';
  return formatDay(date, { weekday: 'long' });
}

/** „Heute“, für Knöpfe und Zeilenanfänge */
export const dayTitle = (date: string, now: Date) => {
  const day = dayName(date, now);
  return `${day[0].toLocaleUpperCase('de-DE')}${day.slice(1)}`;
};

/** „Heute, Abendessen“ */
export const slotName = ({ date, mealType }: MealSlot, now: Date) => `${dayTitle(date, now)}, ${mealMeta[mealType].label}`;

/** „Heute gibt’s“, „Morgen gibt’s“, „Am Sonntag gibt’s“ */
export function winnerCall(date: string, now: Date) {
  const day = dayName(date, now);
  return day === 'heute' ? 'Heute gibt’s' : day === 'morgen' ? 'Morgen gibt’s' : `Am ${day} gibt’s`;
}
