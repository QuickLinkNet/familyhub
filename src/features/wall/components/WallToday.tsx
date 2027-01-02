import { GroupRounded } from '@mui/icons-material';
import { Avatar, Box, ButtonBase, Typography } from '@mui/material';
import { useState } from 'react';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { MetaChip } from '../../../components/atoms/MetaChip';
import { FitList } from '../../../components/organisms/FitList';
import { addDays } from '../../../utils/dates';
import { EventPeekDialog } from '../../calendar/components/EventPeekDialog';
import { useCalendarEvents } from '../../calendar/hooks/useCalendar';
import type { CalendarEvent } from '../../calendar/types/calendar';
import { eventsOnDay, startOfDay } from '../../calendar/utils/calendarDates';
import { allDayLabel, eventTime, nextTimedEvent, soonLabel } from '../../calendar/utils/eventTiming';
import { WallPanel } from './WallPanel';

export function WallToday({ now }: { now: Date }) {
  const [opened, setOpened] = useState<CalendarEvent | null>(null);
  const start = startOfDay(now);
  const query = useCalendarEvents(start.toISOString(), addDays(start, 1).toISOString(), { wall: true });
  const today = eventsOnDay(query.data ?? [], start);
  const allDay = today.filter(event => event.allDay);
  const timed = today.filter(event => !event.allDay).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const past = timed.filter(event => new Date(event.endsAt) <= now).slice(-1);
  const open = timed.filter(event => new Date(event.endsAt) > now);
  const next = nextTimedEvent(timed, now);

  const row = (event: CalendarEvent) => {
    const person = event.members[0];
    const isNext = event.id === next?.id;
    const others = event.members.slice(1).map(member => member.name).join(', ');
    const dayPart = event.dayPart && allDayLabel(event);
    const note = isNext
      ? [soonLabel(event, now), others ? `mit ${others}` : event.location]
      : [dayPart, event.location, event.members.map(member => member.name).join(', ')];
    return (
      <ButtonBase key={event.id} className={`fh-wall-event${isNext ? ' is-next' : ''}${past.includes(event) ? ' is-past' : ''}`} onClick={() => setOpened(event)}>
        <time>{event.allDay ? 'Heute' : eventTime(event.startsAt)}</time>
        <span className="fh-wall-event-card">
          {person ? <MemberAvatar name={person.name} color={person.color} /> : <Avatar><GroupRounded /></Avatar>}
          <span><strong>{event.title}</strong><small>{note.filter(Boolean).join(' · ') || 'Alle'}</small></span>
        </span>
      </ButtonBase>
    );
  };

  return (
    <WallPanel className="is-agenda" title="Heute" meta={<MetaChip>{today.length} {today.length === 1 ? 'Termin' : 'Termine'}</MetaChip>} query={query}>
      {today.length === 0 && <Typography className="fh-widget-empty">Heute ist Raum für euch.</Typography>}
      <FitList>
        {[...allDay.map(row), ...past.map(row), timed.length > 0 && <Box key="now" className="fh-wall-now"><span>Jetzt</span></Box>, ...open.map(row)].filter(Boolean)}
      </FitList>
      <EventPeekDialog event={opened} onClose={() => setOpened(null)} />
    </WallPanel>
  );
}
