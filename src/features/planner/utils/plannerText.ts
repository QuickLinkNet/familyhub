import { formatDay } from '../../../utils/dates.ts';
import { partLabel } from '../constants/magnetGroups.ts';
import type { PlannerCell, PlannerItem, PlannerPerson } from '../types/planner';

const repeats = { DAILY: 'jeden Tag', WEEKLY: 'jede Woche', MONTHLY: 'jeden Monat', YEARLY: 'jedes Jahr' } as const;
export const repeatLabel = (item: Pick<PlannerItem, 'repeat'>) => (item.repeat ? repeats[item.repeat] : '');

/** Wer dabei ist. `all`, wenn es die ganze Familie ist oder niemand genannt wird. */
export function peopleOf(item: Pick<PlannerItem, 'memberIds'>, people: PlannerPerson[]): PlannerPerson[] | 'all' {
  const who = people.filter(person => item.memberIds.includes(person.id));
  return who.length === 0 || (who.length > 1 && who.length === people.length) ? 'all' : who;
}

export const dayName = (date: string) => formatDay(date, { weekday: 'long' });
/** „Samstag Nachmittag“, ohne Abschnitt nur „Samstag“. */
export const cellName = ({ date, part }: PlannerCell) => `${dayName(date)}${part ? ` ${partLabel(part)}` : ''}`;

/** „Montag, 16:00 bis 17:00“ oder „Montag Vormittag“. */
export function whenLabel({ date, dayPart, time, endTime }: PlannerItem) {
  return time ? `${dayName(date)}, ${time}${endTime ? ` bis ${endTime}` : ''}` : cellName({ date, part: dayPart });
}

/** Trennstellen für lange Wörter, die nicht auf den schmalen Streifen passen. Nur für die Anzeige. */
export const softBreaks = (title: string) => title.replace(/(Hausauf|Spazier|raus|Musik|Physio|Ergo|Geburtstags|Familien|Indoor|Streichel|Freizeit|Mittags|Advents|Weihnachts|Spiele|Schwimm|Logo|Eltern|Kinder|Schul|Fahrrad|Zahn)(?=\p{Ll}{4})/gu, '$1\u00AD');

/** Ganzer Satz zum Vorlesen: „Fußball, Paul, Montag 16:00 Uhr, jede Woche“. */
export function itemSentence(item: PlannerItem, people: PlannerPerson[]) {
  const who = peopleOf(item, people);
  return [
    item.title,
    who === 'all' ? 'alle' : who.map(person => person.name).join(' und '),
    item.time ? `${dayName(item.date)} ${item.time} Uhr` : cellName({ date: item.date, part: item.dayPart }),
    repeatLabel(item),
    item.surprise && !item.hidden && 'Überraschung',
    item.done && 'erledigt',
  ].filter(Boolean).join(', ');
}
