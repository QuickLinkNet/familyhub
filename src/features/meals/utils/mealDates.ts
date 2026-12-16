import { addDays, localDate } from '../../../utils/dates';

export { addDays, localDate };
export const weekStart = (date: Date) => { const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate()); const day = copy.getDay() || 7; copy.setDate(copy.getDate() - day + 1); return copy; };
export const weekDays = (start: Date) => Array.from({ length: 7 }, (_, index) => addDays(start, index));
