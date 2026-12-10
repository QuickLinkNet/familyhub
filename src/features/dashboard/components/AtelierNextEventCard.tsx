import { ArrowForwardRounded, LocationOnRounded, ScheduleRounded } from '@mui/icons-material';
import { Box, Button, Card, CardContent, Stack, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import type { CalendarEvent } from '../../calendar/types/calendar';

const timeFormatter = new Intl.DateTimeFormat('de-DE', { hour: '2-digit', minute: '2-digit' });
const dateFormatter = new Intl.DateTimeFormat('de-DE', { weekday: 'short', day: 'numeric', month: 'short' });

function eventTime(event: CalendarEvent) {
  if (event.allDay) return 'Ganztägig';
  return `${timeFormatter.format(new Date(event.startsAt))} – ${timeFormatter.format(new Date(event.endsAt))}`;
}

export function AtelierNextEventCard({ event }: { event?: CalendarEvent }) {
  return (
    <Card className="fh-atelier-next-card" component="section" aria-label="Als Nächstes">
      <CardContent>
        <Stack spacing={2} height="100%">
          <Typography className="fh-atelier-card-label" variant="overline">Als Nächstes</Typography>
          {event ? (
            <>
              <Box>
                <Typography variant="h4" className="fh-atelier-next-title">{event.title}</Typography>
                <Typography className="fh-atelier-next-date">{dateFormatter.format(new Date(event.startsAt))}</Typography>
              </Box>
              <Stack spacing={1} className="fh-atelier-next-meta">
                <Stack direction="row" gap={1} alignItems="center"><ScheduleRounded fontSize="small" />{eventTime(event)}</Stack>
                {event.location && <Stack direction="row" gap={1} alignItems="center"><LocationOnRounded fontSize="small" />{event.location}</Stack>}
              </Stack>
            </>
          ) : (
            <Box flex={1}><Typography variant="h4" className="fh-atelier-next-title">Heute ist Raum für euch.</Typography><Typography className="fh-atelier-next-date">Keine weiteren Termine im Kalender.</Typography></Box>
          )}
          <Button component={Link} to="/calendar" endIcon={<ArrowForwardRounded />} variant="outlined" className="fh-atelier-next-action">Zum Kalender</Button>
        </Stack>
      </CardContent>
    </Card>
  );
}
