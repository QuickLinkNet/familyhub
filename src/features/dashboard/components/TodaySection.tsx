import { ScheduleRounded } from '@mui/icons-material';
import { Box, useMediaQuery, useTheme } from '@mui/material';
import { useState } from 'react';
import { MetaChip } from '../../../components/atoms/MetaChip';
import { ChoiceChips } from '../../../components/molecules/ChoiceChips';
import { WidgetCard } from '../../../components/molecules/WidgetCard';
import { addDays } from '../../../utils/dates';
import { EventPeekDialog } from '../../calendar/components/EventPeekDialog';
import { useCalendarEvents } from '../../calendar/hooks/useCalendar';
import type { CalendarEvent } from '../../calendar/types/calendar';
import { eventsOnDay, startOfDay, startOfWeek } from '../../calendar/utils/calendarDates';
import { allDayLabel, nextTimedEvent } from '../../calendar/utils/eventTiming';
import type { FamilyMember } from '../../family/types/familyMember';
import { AgendaList } from './AgendaList';
import { DayBand } from './DayBand';
import { NextUpCard } from './NextUpCard';
import { WeekBand } from './WeekBand';

const quietHour = (value: string) => { const end = new Date(value); return end.getHours() + (end.getMinutes() ? 1 : 0); };

/** „Heute im Haus“ und „Als Nächstes“ teilen sich dieselben Termine. */
export function TodaySection({ now, members, personId }: { now: Date; members: FamilyMember[]; personId: string }) {
  const compact = useMediaQuery(useTheme().breakpoints.down('md'));
  const [view, setView] = useState<'day' | 'week'>('day');
  const [opened, setOpened] = useState<CalendarEvent | null>(null);
  const dayStart = startOfDay(now);
  const weekStart = startOfWeek(now);
  const near = useCalendarEvents(dayStart.toISOString(), addDays(dayStart, 2).toISOString());
  const week = useCalendarEvents(weekStart.toISOString(), addDays(weekStart, 7).toISOString());
  const ofPerson = (events: CalendarEvent[]) => (personId ? events.filter(event => event.members.some(member => member.id === personId)) : events);
  const nearEvents = ofPerson(near.data ?? []);
  const today = eventsOnDay(nearEvents, dayStart);
  const timed = today.filter(event => !event.allDay);
  const allDay = today.filter(event => event.allDay);
  const people = personId ? members.filter(member => member.id === personId) : members;
  const next = nextTimedEvent(nearEvents, now);
  const upcoming = [...allDay, ...timed.filter(event => new Date(event.endsAt) > now && event.id !== next?.id).sort((a, b) => a.startsAt.localeCompare(b.startsAt))];
  const quietFrom = Math.max(0, ...timed.map(event => quietHour(event.endsAt)));

  return (
    <Box className="fh-today">
      <WidgetCard
        title={compact ? 'Heute' : 'Heute im Haus'}
        icon={<ScheduleRounded />}
        meta={compact ? undefined : `${today.length} ${today.length === 1 ? 'Termin' : 'Termine'}, ${people.length} ${people.length === 1 ? 'Person' : 'Personen'}`}
        link={compact ? { to: '/calendar', label: 'Kalender' } : undefined}
        query={near}
      >
        {compact ? <AgendaList events={upcoming} onOpen={setOpened} /> : (
          <>
            <ChoiceChips className="fh-segment" label="Zeitraum" value={view} onChange={setView} options={[{ value: 'day', label: 'Tag' }, { value: 'week', label: 'Woche' }]} />
            {view === 'day'
              ? <DayBand events={timed} people={people} now={now} dayStart={dayStart} onOpen={setOpened} />
              : <WeekBand events={ofPerson(week.data ?? [])} people={people} weekStart={weekStart} onOpen={setOpened} />}
            {view === 'day' && <Box className="fh-chip-row fh-day-foot">
              {allDay.map(event => <MetaChip key={event.id}>{event.title} · {allDayLabel(event).toLowerCase()}</MetaChip>)}
              {timed.length === 0 && <MetaChip>Heute ist Raum für euch.</MetaChip>}
              {quietFrom > 0 && quietFrom <= 19 && <MetaChip>Ruhiger Abend ab {quietFrom}:00</MetaChip>}
            </Box>}
          </>
        )}
      </WidgetCard>
      <NextUpCard events={nearEvents} now={now} onOpen={setOpened} />
      <EventPeekDialog event={opened} onClose={() => setOpened(null)} />
    </Box>
  );
}
