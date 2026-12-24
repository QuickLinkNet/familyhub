import { useState } from 'react';
import type { BoardKid, CardMember } from '../types/board';

const everyDay = [1, 2, 3, 4, 5, 6, 7];
const sameDays = (members: CardMember[]) => members.every(member => member.weekdays.join() === members[0].weekdays.join());

/** „Für wen?“ und an welchen Tagen. Auf Wunsch bekommt jedes Kind eigene Tage. `everyone` wählt anfangs alle Kinder. */
export function useCardSchedule(kids: BoardKid[], initial: CardMember[] = [], everyone = false) {
  const [who, setWho] = useState(() => (initial.length ? initial.map(member => member.memberId) : everyone || kids.length === 1 ? kids.map(kid => kid.id) : []));
  const [days, setDays] = useState(() => initial[0]?.weekdays ?? everyDay);
  const [ownDays, setOwnDays] = useState<Record<string, number[]>>(() => Object.fromEntries(initial.map(member => [member.memberId, member.weekdays])));
  const [split, setSplit] = useState(() => initial.length > 1 && !sameDays(initial));
  const chosen = kids.filter(kid => who.includes(kid.id));
  const separate = split && chosen.length > 1;
  const daysOf = (kidId: string) => (separate ? ownDays[kidId] ?? days : days);
  const members: CardMember[] = chosen.map(kid => ({ memberId: kid.id, weekdays: daysOf(kid.id) }));
  return {
    kids,
    who,
    setWho,
    chosen,
    split: separate,
    setSplit,
    days,
    setDays,
    daysOf,
    setDaysOf: (kidId: string, next: number[]) => setOwnDays(current => ({ ...current, [kidId]: next })),
    members,
    ready: members.length > 0 && members.every(member => member.weekdays.length > 0),
  };
}

export type CardSchedule = ReturnType<typeof useCardSchedule>;
