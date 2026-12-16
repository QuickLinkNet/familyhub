import { LocationOnRounded, RouteRounded, ScheduleRounded } from '@mui/icons-material';
import { Box, Button, Stack, Typography } from '@mui/material';
import { AvatarStack } from '../../../components/atoms/AvatarStack';
import type { CalendarEvent } from '../../calendar/types/calendar';
import { countdown, eventTime, eventTimeRange, nextTimedEvent } from '../../calendar/utils/eventTiming';

interface NextUpCardProps {
  /** Termine von heute und morgen. */
  events: CalendarEvent[];
  now: Date;
  onOpen: (event: CalendarEvent) => void;
}

export function NextUpCard({ events, now, onOpen }: NextUpCardProps) {
  const event = nextTimedEvent(events, now);
  if (!event) {
    return (
      <Stack className="fh-next-up is-empty" component="section" aria-label="Als Nächstes">
        <Typography className="fh-page-eyebrow">Als Nächstes</Typography>
        <Typography component="h2">Heute steht nichts mehr an.</Typography>
        <Typography>Zeit für die schönen Dinge.</Typography>
      </Stack>
    );
  }
  const left = countdown(event, now);
  const after = nextTimedEvent(events.filter(item => item.id !== event.id && item.startsAt >= event.startsAt), now);
  const route = event.location && `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.location)}`;
  return (
    <Stack className="fh-next-up" component="section" aria-label="Als Nächstes">
      <Stack direction="row" justifyContent="space-between" gap={2}>
        <Typography className="fh-page-eyebrow"><i aria-hidden="true" /> Als Nächstes</Typography>
        <AvatarStack people={event.members} size={44} max={3} />
      </Stack>
      <Typography className="fh-next-up-count"><strong>{left.value}</strong> <em>{left.unit}</em></Typography>
      <Typography component="h2">{event.title}</Typography>
      <Stack className="fh-next-up-meta" direction="row" flexWrap="wrap">
        <span><ScheduleRounded /> {eventTimeRange(event)}</span>
        {event.location && <span><LocationOnRounded /> {event.location}</span>}
      </Stack>
      <Stack className="fh-next-up-foot" direction="row" alignItems="center" gap={1.25}>
        {route && <Button className="is-light" component="a" href={route} target="_blank" rel="noopener noreferrer" startIcon={<RouteRounded />}>Route</Button>}
        <Button onClick={() => onOpen(event)}>Details</Button>
        {after && <Box className="fh-next-up-after"><small>Danach</small><strong>{eventTime(after.startsAt)} {after.title}</strong></Box>}
      </Stack>
    </Stack>
  );
}
