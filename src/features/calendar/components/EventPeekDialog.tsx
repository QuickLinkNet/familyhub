import { LockRounded, PlaceRounded } from '@mui/icons-material';
import { Button, Chip, Stack, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import type { CalendarEvent } from '../types/calendar';
import { fullDayFormatter } from '../utils/calendarDates';
import { eventTimeRange } from '../utils/eventTiming';

/** Termin kurz ansehen, außerhalb des Kalenders. Bearbeitet wird im Kalender. */
export function EventPeekDialog({ event, onClose }: { event: CalendarEvent | null; onClose: () => void }) {
  if (!event) return null;
  return (
    <ResponsiveDialog open width={460} eyebrow={event.calendar.name} title={event.title} onClose={onClose} actions={<Button variant="contained" component={Link} to="/calendar">Im Kalender öffnen</Button>}>
      <Typography fontWeight={700}>{fullDayFormatter.format(new Date(event.startsAt))} · {eventTimeRange(event)}</Typography>
      {event.isPrivate && <Stack direction="row" gap={1} alignItems="center"><LockRounded fontSize="small" color="action" /><Typography>{event.masked ? 'Privat – Details sieht nur, wer den Termin angelegt hat.' : 'Privater Termin'}</Typography></Stack>}
      {event.location && <Stack direction="row" gap={1} alignItems="center"><PlaceRounded fontSize="small" /><Typography>{event.location}</Typography></Stack>}
      {event.description && <Typography color="text.secondary" whiteSpace="pre-wrap">{event.description}</Typography>}
      {event.members.length > 0 && <Stack direction="row" gap={1} flexWrap="wrap">{event.members.map(member => <Chip key={member.id} avatar={<MemberAvatar name={member.name} color={member.color} />} label={member.name} />)}</Stack>}
    </ResponsiveDialog>
  );
}
