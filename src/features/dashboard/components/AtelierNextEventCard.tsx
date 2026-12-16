import { ArrowForwardRounded, LocationOnRounded, RouteRounded, ScheduleRounded } from '@mui/icons-material';
import { Box, Button, Card, CardContent, Stack, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import type { CalendarEvent } from '../../calendar/types/calendar';

const timeFormatter = new Intl.DateTimeFormat('de-DE', { hour: '2-digit', minute: '2-digit' });

function countdown(event: CalendarEvent) {
  const minutes = Math.max(0, Math.round((new Date(event.startsAt).getTime() - Date.now()) / 60_000));
  if (minutes < 60) return { value: String(minutes), unit: minutes === 1 ? 'Minute' : 'Minuten' };
  if (minutes < 360) return { value: `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`, unit: 'Stunden' };
  return { value: timeFormatter.format(new Date(event.startsAt)), unit: 'Uhr' };
}

export function AtelierNextEventCard({ event }: { event?: CalendarEvent }) {
  const remaining = event ? countdown(event) : null;
  const routeUrl = event?.location ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.location)}` : null;
  return <Card className="fh-atelier-next-card" component="section" aria-label="Als Nächstes">
    <CardContent>
      <Stack spacing={2} height="100%">
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" gap={2}>
          <Typography className="fh-atelier-card-label" variant="overline">Als Nächstes</Typography>
          {event?.members.length ? <Stack className="fh-atelier-next-avatars" direction="row">{event.members.slice(0, 3).map(member => <MemberAvatar key={member.id} name={member.name} color={member.color} sx={{ width: 38, height: 38, fontSize: 13 }} />)}</Stack> : null}
        </Stack>
        {event && remaining ? <>
          <Box className="fh-atelier-next-countdown"><Typography component="span">{remaining.value}</Typography><Typography component="small">{remaining.unit}</Typography></Box>
          <Box>
            <Typography variant="h4" className="fh-atelier-next-title">{event.title}</Typography>
            <Stack direction="row" gap={1.5} flexWrap="wrap" className="fh-atelier-next-meta">
              <Stack direction="row" gap={0.75} alignItems="center"><ScheduleRounded fontSize="small" />{timeFormatter.format(new Date(event.startsAt))} – {timeFormatter.format(new Date(event.endsAt))}</Stack>
              {event.location && <Stack direction="row" gap={0.75} alignItems="center"><LocationOnRounded fontSize="small" />{event.location}</Stack>}
            </Stack>
          </Box>
        </> : <Box flex={1}><Typography variant="h4" className="fh-atelier-next-title">Heute ist Raum für euch.</Typography><Typography className="fh-atelier-next-date">Keine weiteren Termine im Kalender.</Typography></Box>}
        <Stack direction="row" gap={1} mt="auto">
          {routeUrl && <Button component="a" href={routeUrl} target="_blank" rel="noopener noreferrer" startIcon={<RouteRounded />} variant="contained" className="fh-atelier-next-route">Route</Button>}
          <Button component={Link} to="/calendar" endIcon={<ArrowForwardRounded />} variant="outlined" className="fh-atelier-next-action">Details</Button>
        </Stack>
      </Stack>
    </CardContent>
  </Card>;
}
