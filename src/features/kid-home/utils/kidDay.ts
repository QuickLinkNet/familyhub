import type { CalendarEvent } from '../../calendar/types/calendar';
import type { RoutinePeriod } from '../../tasks/types/task';

/** Ab 18 Uhr Ortszeit gilt der Abendmodus (Spec 22, E3). */
export const eveningHour = 18;
export const isEvening = (now: Date) => now.getHours() >= eveningHour;

export function kidGreeting(now: Date) {
  if (isEvening(now)) return 'Gute Nacht,';
  return now.getHours() < 11 ? 'Guten Morgen,' : 'Hallo,';
}

const periodOrder: RoutinePeriod[] = ['MORNING', 'AFTERNOON', 'EVENING'];
export const periodOf = (now: Date): RoutinePeriod => (now.getHours() < 12 ? 'MORNING' : now.getHours() < eveningHour ? 'AFTERNOON' : 'EVENING');

/** Die Routine der aktuellen Tageszeit steht oben, die übrigen folgen in Tagesreihenfolge. */
export const routineRank = (period: RoutinePeriod, now: Date) => {
  const current = periodOf(now);
  return period === current ? -1 : periodOrder.indexOf(period);
};

const dayKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const startOf = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
const plusDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
const isWeekday = (date: Date) => date.getDay() !== 0 && date.getDay() !== 6;

export const isSchoolHolidayEvent = (event: CalendarEvent) => event.calendar.name.startsWith('Schulferien');

/** Schultage (Mo–Fr) ab heute bis vor den Ferienbeginn. */
export function schoolDaysUntil(now: Date, start: Date) {
  let days = 0;
  for (let day = startOf(now); day < startOf(start); day = plusDays(day, 1)) if (isWeekday(day)) days += 1;
  return days;
}

/** „noch 3 Schultage bis zu den Ferien“, in den Ferien „Ferien!“, ohne Ferienkalender nichts. */
export function holidayHint(events: CalendarEvent[], now: Date): string | null {
  const holidays = events.filter(isSchoolHolidayEvent).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const today = dayKey(now);
  if (holidays.some(event => dayKey(new Date(event.startsAt)) <= today && dayKey(new Date(event.endsAt)) > today)) return 'Ferien! Genieß die freie Zeit';
  const next = holidays.find(event => dayKey(new Date(event.startsAt)) > today);
  if (!next) return null;
  const days = schoolDaysUntil(now, new Date(next.startsAt));
  if (days === 0) return 'Ab morgen sind Ferien!';
  return `noch ${days} ${days === 1 ? 'Schultag' : 'Schultage'} bis zu den Ferien`;
}

const weekdayName = (date: Date) => new Intl.DateTimeFormat('de-DE', { weekday: 'long' }).format(date);

interface TomorrowInput {
  now: Date;
  /** Wochentage (1 = Mo … 7 = So), an denen das Kind Unterricht hat. */
  lessonDays: number[];
  /** Ob morgen Ferien sind. */
  holiday: boolean;
}

/** „Samstag, keine Schule“ – ohne Stundenplan nur der Wochentag. `free` heißt: morgen keine Schule. */
export function tomorrowTitle({ now, lessonDays, holiday }: TomorrowInput) {
  const tomorrow = plusDays(now, 1);
  const name = weekdayName(tomorrow);
  if (!lessonDays.length && !holiday) return { title: name, free: false };
  const free = holiday || !lessonDays.includes(tomorrow.getDay() || 7);
  return { title: free ? `${name}, keine Schule` : `${name}, Schultag`, free };
}
