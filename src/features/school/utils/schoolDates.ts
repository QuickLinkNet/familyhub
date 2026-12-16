export const localDate = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
export const addDays = (date: Date, days: number) => { const next = new Date(date); next.setDate(next.getDate() + days); return next; };
export const weekStart = (date: Date) => { const start = new Date(date); const day = start.getDay() || 7; start.setDate(start.getDate() - day + 1); start.setHours(12, 0, 0, 0); return start; };
export const shortDate = (value: string) => new Intl.DateTimeFormat('de-DE', { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(`${value}T12:00:00`));

export const isoWeekNumber = (date: Date) => {
  const reference = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = reference.getUTCDay() || 7;
  reference.setUTCDate(reference.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(reference.getUTCFullYear(), 0, 1));
  return Math.ceil(((reference.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
};

export function nextSchoolDay(referenceDate: Date, weekdays: readonly number[]) {
  const available = new Set(weekdays);
  for (let offset = 1; offset <= 7; offset += 1) {
    const candidate = addDays(referenceDate, offset);
    const weekday = candidate.getDay() || 7;
    if (available.has(weekday)) return { date: candidate, weekday };
  }
  return null;
}

export function nextLessonDate(referenceDate: Date, weekdays: readonly number[]) {
  return nextSchoolDay(referenceDate, weekdays)?.date ?? addDays(referenceDate, 1);
}
