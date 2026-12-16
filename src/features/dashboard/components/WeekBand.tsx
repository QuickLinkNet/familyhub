import { Box, ButtonBase } from '@mui/material';
import { Fragment, type CSSProperties } from 'react';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { resolveMemberColor } from '../../../theme/memberPalette';
import { addDays, formatDay, localDate, shortWeekday } from '../../../utils/dates';
import type { CalendarEvent } from '../../calendar/types/calendar';
import { eventsOnDay } from '../../calendar/utils/calendarDates';
import { eventTimeRange } from '../../calendar/utils/eventTiming';
import type { BandPerson } from '../utils/dayBand';

const visiblePerDay = 2;

interface WeekBandProps { events: CalendarEvent[]; people: BandPerson[]; weekStart: Date; onOpen: (event: CalendarEvent) => void }

/** Wochenansicht des Tagesbands: gleiche Spuren, Spalten Montag bis Sonntag. */
export function WeekBand({ events, people, weekStart, onOpen }: WeekBandProps) {
  const days = Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));
  const today = localDate();
  return (
    <Box className="fh-week-band">
      <span />
      {days.map(day => <strong key={localDate(day)} className={localDate(day) === today ? 'is-today' : undefined}>{shortWeekday(day)} {day.getDate()}</strong>)}
      {people.map(person => (
        <Fragment key={person.id}>
          <span className="fh-day-person"><MemberAvatar name={person.name} color={person.color} />{person.name}</span>
          {days.map(day => {
            const own = eventsOnDay(events, day).filter(event => event.members.some(member => member.id === person.id));
            return (
              <Box key={localDate(day)} className="fh-week-cell" aria-label={`${person.name}, ${formatDay(day, { weekday: 'long' })}`} style={{ '--lane-color': resolveMemberColor(person) } as CSSProperties}>
                {own.slice(0, visiblePerDay).map(event => <ButtonBase key={event.id} title={`${event.title} · ${eventTimeRange(event)}`} onClick={() => onOpen(event)}>{event.title}</ButtonBase>)}
                {own.length > visiblePerDay && <small>+{own.length - visiblePerDay}</small>}
              </Box>
            );
          })}
        </Fragment>
      ))}
    </Box>
  );
}
