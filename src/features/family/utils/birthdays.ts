import { daysBetween, formatDay, localDate } from '../../../utils/dates';
import type { FamilyMember } from '../types/familyMember';

/** So viele Tage vorher wird ein Geburtstag groß angekündigt. */
export const birthdayNoticeDays = 31;

export interface Birthday {
  member: FamilyMember;
  /** Nächster Geburtstag als `JJJJ-MM-TT`. */
  date: string;
  days: number;
  /** Alter an diesem Tag. */
  turns: number;
}

const isLeapYear = (year: number) => (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;

/** Der 29. Februar zählt in anderen Jahren am 28. */
function birthdayInYear(birthDate: string, year: number) {
  const monthDay = birthDate.slice(5, 10);
  return `${year}-${monthDay === '02-29' && !isLeapYear(year) ? '02-28' : monthDay}`;
}

export function nextBirthday(member: FamilyMember, today = localDate()): Birthday | null {
  if (!member.birthDate) return null;
  const thisYear = Number(today.slice(0, 4));
  const inThisYear = birthdayInYear(member.birthDate, thisYear);
  const date = inThisYear >= today ? inThisYear : birthdayInYear(member.birthDate, thisYear + 1);
  return { member, date, days: daysBetween(today, date), turns: Number(date.slice(0, 4)) - Number(member.birthDate.slice(0, 4)) };
}

export function ageOf(member: FamilyMember, today = localDate()) {
  const birthday = nextBirthday(member, today);
  if (!birthday) return null;
  return Math.max(0, birthday.days === 0 ? birthday.turns : birthday.turns - 1);
}

export const yearsLabel = (age: number) => `${age} ${age === 1 ? 'Jahr' : 'Jahre'}`;

/** „heute“, „morgen“, „in 12 Tagen“. */
export const birthdayDistance = (days: number) => (days === 0 ? 'heute' : days === 1 ? 'morgen' : `in ${days} Tagen`);

/** „21. Dezember“, mit `weekday` auch „Montag, 21. Dezember“. */
export const birthdayDate = (date: string, weekday = false) =>
  formatDay(date, { ...(weekday ? { weekday: 'long' } : {}), day: 'numeric', month: 'long' });

/** Alle Geburtstage, der nächste zuerst. */
export const upcomingBirthdays = (members: FamilyMember[], today = localDate()) =>
  members.map(member => nextBirthday(member, today)).filter(birthday => birthday !== null).sort((a, b) => a.days - b.days || a.member.name.localeCompare(b.member.name, 'de'));
