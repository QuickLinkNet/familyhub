import { AccessTimeRounded, ArrowForwardRounded, CalendarMonthRounded, LocationOnRounded } from '@mui/icons-material';
import { Box, Button, Card, CardContent, Stack, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import type { FamilyMember } from '../../family/types/familyMember';
import type { CalendarEvent } from '../../calendar/types/calendar';

const clock = new Intl.DateTimeFormat('de-DE', { hour: '2-digit', minute: '2-digit' });
const hourStart = 7;
const hourEnd = 21;

interface AtelierTodayBandProps {
  events: CalendarEvent[];
  members: FamilyMember[];
  loading: boolean;
  error: boolean;
}

function percent(date: Date) {
  return Math.max(0, Math.min(100, ((date.getHours() + date.getMinutes() / 60 - hourStart) / (hourEnd - hourStart)) * 100));
}

function EventChip({ event }: { event: CalendarEvent }) {
  const start = new Date(event.startsAt);
  const end = new Date(event.endsAt);
  return <Box className="fh-atelier-event-chip" sx={{ left: `${percent(start)}%`, width: `${Math.max(7, percent(end) - percent(start))}%` }} title={`${event.title} · ${clock.format(start)}`}><Typography component="span" noWrap>{event.title}</Typography></Box>;
}

function MobileEventRow({ event }: { event: CalendarEvent }) {
  const member = event.members[0];
  return <Box className="fh-atelier-mobile-event-row">
    <Typography className="fh-atelier-mobile-event-time">{event.allDay ? 'Ganztägig' : clock.format(new Date(event.startsAt))}</Typography>
    <Box className="fh-atelier-mobile-event-marker" style={{ backgroundColor: member?.color ?? event.calendar.color }} />
    <Box minWidth={0} flex={1}>
      <Typography fontWeight={850} noWrap>{event.title}</Typography>
      <Stack direction="row" alignItems="center" gap={0.5} color="text.secondary">
        {event.location && <LocationOnRounded className="fh-atelier-mobile-event-location" />}
        <Typography variant="body2" noWrap>{[member?.name, event.location].filter(Boolean).join(' · ')}</Typography>
      </Stack>
    </Box>
    {member && <MemberAvatar name={member.name} color={member.color} sx={{ width: 36, height: 36, fontSize: 13 }} />}
  </Box>;
}

export function AtelierTodayBand({ events, members, loading, error }: AtelierTodayBandProps) {
  const active = members.filter(member => member.isActive);
  const unassigned = events.filter(event => event.members.length === 0);
  const rows = unassigned.length ? [{ id: 'all', name: 'Alle', color: '', events: unassigned }, ...active.map(member => ({ ...member, events: events.filter(event => event.members.some(attendee => attendee.id === member.id)) }))] : active.map(member => ({ ...member, events: events.filter(event => event.members.some(attendee => attendee.id === member.id)) }));
  const nowPosition = percent(new Date());
  const orderedEvents = events.slice().sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  return <Card className="fh-atelier-day-band" component="section" aria-label="Heute im Haus">
    <CardContent>
      <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2} className="fh-atelier-day-band-header">
        <Stack direction="row" alignItems="center" gap={1}><Box className="fh-atelier-card-icon"><CalendarMonthRounded /></Box><Typography fontWeight={800}>Heute im Haus</Typography><Typography color="text.secondary">· {loading ? '…' : `${events.length} ${events.length === 1 ? 'Termin' : 'Termine'}`}</Typography></Stack>
        <Button component={Link} to="/calendar" size="small" endIcon={<ArrowForwardRounded />}>Kalender</Button>
      </Stack>
      {error ? <Typography color="error.main" py={3}>Termine konnten nicht geladen werden.</Typography> : loading ? <Typography color="text.secondary" py={3}>Tagesplan wird geladen …</Typography> : orderedEvents.length ? <>
        <Box className="fh-atelier-day-band-desktop">
          <Box className="fh-atelier-time-scale" aria-hidden="true">{Array.from({ length: hourEnd - hourStart + 1 }, (_, index) => <Typography key={index}>{hourStart + index}</Typography>)}</Box>
          <Box className="fh-atelier-day-band-rows">{rows.map(row => <Box className="fh-atelier-day-row" key={row.id}><Box className="fh-atelier-day-person">{row.id === 'all' ? <Box className="fh-atelier-card-icon"><AccessTimeRounded /></Box> : <MemberAvatar name={row.name} color={row.color} sx={{ width: 30, height: 30, fontSize: 13 }} />}<Typography noWrap title={row.name}>{row.name}</Typography></Box><Box className="fh-atelier-day-track"><Box className="fh-atelier-day-grid" />{row.events.map(event => <EventChip key={event.id} event={event} />)}{nowPosition > 0 && nowPosition < 100 && <Box className="fh-atelier-now-line" style={{ left: `${nowPosition}%` }} />}</Box></Box>)}</Box>
        </Box>
        <Stack className="fh-atelier-mobile-agenda" divider={<Box className="fh-atelier-mobile-event-divider" />}>{orderedEvents.slice(0, 4).map(event => <MobileEventRow key={event.id} event={event} />)}</Stack>
      </> : <Box className="fh-atelier-empty-band"><AccessTimeRounded /><Typography>Heute ist noch Raum für euch.</Typography><Button component={Link} to="/calendar" size="small">Termin anlegen</Button></Box>}
    </CardContent>
  </Card>;
}
