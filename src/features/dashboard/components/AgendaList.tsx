import { Box, ButtonBase, Typography } from '@mui/material';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { resolveMemberColor } from '../../../theme/memberPalette';
import type { CalendarEvent } from '../../calendar/types/calendar';
import { allDayLabel, eventTime } from '../../calendar/utils/eventTiming';

/** Heutige Termine als Liste, ersetzt das Tagesband auf dem Handy. */
export function AgendaList({ events, onOpen }: { events: CalendarEvent[]; onOpen: (event: CalendarEvent) => void }) {
  if (!events.length) return <Typography className="fh-widget-empty">Heute kommt nichts mehr.</Typography>;
  return (
    <Box className="fh-agenda">
      {events.map(event => {
        const person = event.members[0];
        return (
          <ButtonBase key={event.id} onClick={() => onOpen(event)}>
            <time>{event.allDay ? (event.dayPart ? 'Heute' : 'Ganztags') : eventTime(event.startsAt)}</time>
            <i style={{ background: person ? resolveMemberColor(person) : event.calendar.color }} />
            <span><strong>{event.title}</strong><small>{[event.dayPart && allDayLabel(event), event.members.map(member => member.name).join(', ') || 'Alle', event.location].filter(Boolean).join(' · ')}</small></span>
            {person && <MemberAvatar name={person.name} color={person.color} />}
          </ButtonBase>
        );
      })}
    </Box>
  );
}
