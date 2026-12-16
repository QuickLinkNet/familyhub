/** Datumshilfen für alle Seiten. Tage laufen immer in lokaler Zeit als `JJJJ-MM-TT`. */
export const localDate = (date = new Date()) => {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
};

export const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

/** Mittags, damit die Zeitumstellung den Tag nie verschiebt. */
export const parseDay = (value: string) => new Date(`${value}T12:00:00`);

export const formatDay = (value: string | Date, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('de-DE', options).format(typeof value === 'string' ? parseDay(value) : value);

export const daysBetween = (from: string, to: string) =>
  Math.round((parseDay(to).getTime() - parseDay(from).getTime()) / 86400000);

/** „heute 11:20“, „gestern 18:05“, „Mo 20:15“, älter „2. Dez“. */
export function relativeMoment(value: string, today = localDate()) {
  const moment = new Date(value);
  const time = formatDay(moment, { hour: '2-digit', minute: '2-digit' });
  const age = daysBetween(localDate(moment), today);
  if (age <= 0) return `heute ${time}`;
  if (age === 1) return `gestern ${time}`;
  if (age < 7) return `${shortWeekday(moment)} ${time}`;
  return shortDay(moment);
}

export const shortWeekday = (value: string | Date) => formatDay(value, { weekday: 'short' }).replace('.', '');

/** „18. Dez“ ohne Punkt am Ende. */
export const shortDay = (value: string | Date) => formatDay(value, { day: 'numeric', month: 'short' }).replace(/\.$/, '');

/** „Seit gestern“, sonst „Seit 5. Dez“. */
export const overdueSince = (value: string, today = localDate()) => (daysBetween(value, today) === 1 ? 'Seit gestern' : `Seit ${shortDay(value)}`);
