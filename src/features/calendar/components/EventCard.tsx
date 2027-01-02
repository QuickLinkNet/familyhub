import { AutorenewRounded, LocationOnRounded, LockRounded } from '@mui/icons-material';
import { Box, CardActionArea, Chip, Stack, Typography } from '@mui/material';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import type { CalendarEvent } from '../types/calendar';
import { isMaskedEvent } from '../utils/privateEvent';
import { addDays, isSameDay, startOfDay, timeFormatter } from '../utils/calendarDates';
import { eventColorGradient, eventColors } from '../utils/eventColors';
import { allDayLabel } from '../utils/eventTiming';
import { EventMemberRail } from './EventMemberRail';

interface EventCardProps { event: CalendarEvent; canManage?: boolean; onOpen: () => void; compact?: boolean; day?: Date; }

function timeLabel(event: CalendarEvent, day?: Date) {
  if (event.allDay) return allDayLabel(event);
  const startsAt = new Date(event.startsAt);
  const endsAt = new Date(event.endsAt);
  if (!day || isSameDay(startsAt, endsAt)) return `${timeFormatter.format(startsAt)} – ${timeFormatter.format(endsAt)}`;
  if (isSameDay(day, startsAt)) return `Beginn ${timeFormatter.format(startsAt)}`;
  if (isSameDay(day, endsAt)) return `Ende ${timeFormatter.format(endsAt)}`;
  if (startsAt < startOfDay(day) && endsAt > addDays(day, 1)) return 'Läuft weiter';
  return 'Ganztägig';
}

function accessibleLabel(event: CalendarEvent, day?: Date) {
  const title = event.isPrivate ? `${event.title} (privat)` : event.title;
  const people = event.members.length ? `, mit ${event.members.map(member => member.name).join(', ')}` : '';
  return `${title}, ${timeLabel(event, day)}${event.location ? `, ${event.location}` : ''}${people}`;
}

export function EventCard({ event, onOpen, compact = false, day }: EventCardProps) {
  const past = new Date(event.endsAt).getTime() < Date.now();
  const readOnly = event.editable === false || event.source !== 'LOCAL';
  const masked = isMaskedEvent(event);
  const className = ['fh-calendar-event', past && 'is-past', readOnly && 'is-readonly', masked && 'is-private'].filter(Boolean).join(' ');
  return <CardActionArea onClick={onOpen} className={className} aria-label={accessibleLabel(event, day)} sx={{ '--fh-event-gradient': eventColorGradient(event, 'to bottom'), '--fh-event-color': eventColors(event)[0] }}>
    <Stack direction="row" gap={1} className="fh-calendar-event-content">
      <EventMemberRail event={event} />
      <Box minWidth={0} flex={1}>
        <Stack direction="row" alignItems="center" gap={0.5} className="fh-calendar-event-title">
          {event.isPrivate && <LockRounded aria-label="Privater Termin" sx={{ fontSize: 15 }} color="action" />}
          {event.recurrence && <AutorenewRounded aria-label="Wiederholender Termin" sx={{ fontSize: 14 }} color="action" />}
          <Typography variant="subtitle2" lineHeight={1.2} noWrap={compact}>{event.title}</Typography>
        </Stack>
        <Typography variant="caption" color="text.secondary" display="block">{timeLabel(event, day)}</Typography>
        {!compact && event.location && <Stack direction="row" alignItems="center" gap={0.25} mt={0.25}><LocationOnRounded sx={{ fontSize: 14 }} color="action" /><Typography variant="caption" color="text.secondary" noWrap>{event.location}</Typography></Stack>}
        {!compact && <Stack direction="row" gap={0.75} mt={0.75} flexWrap="wrap"><Chip label={event.calendar.name} size="small" className="fh-calendar-event-label" sx={{ '--fh-event-gradient': eventColorGradient(event, 'to right') }} />{event.members.map(member => <MemberAvatar key={member.id} name={member.name} color={member.color} title={member.name} sx={{ width: 22, height: 22, fontSize: 10 }} />)}</Stack>}
      </Box>
    </Stack>
  </CardActionArea>;
}
