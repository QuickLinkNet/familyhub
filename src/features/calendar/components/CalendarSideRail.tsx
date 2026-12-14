import { CalendarMonthRounded, ChevronRightRounded, EventRounded } from '@mui/icons-material';
import { Box, Button, Divider, Stack, Typography } from '@mui/material';
import type { CalendarEvent, FamilyCalendar } from '../types/calendar';
import { fullDayFormatter, monthTitleFormatter } from '../utils/calendarDates';
import { EventCard } from './EventCard';

interface CalendarSideRailProps {
  events: CalendarEvent[];
  calendars: FamilyCalendar[];
  canManage: boolean;
  onOpen: (event: CalendarEvent) => void;
}

export function CalendarSideRail({ events, calendars, canManage, onOpen }: CalendarSideRailProps) {
  const upcoming = [...events]
    .filter(event => new Date(event.endsAt) >= new Date())
    .sort((left, right) => left.startsAt.localeCompare(right.startsAt))
    .slice(0, 3);

  return (
    <Box className="fh-calendar-side-rail">
      <Box className="fh-calendar-next-up">
        <Typography className="fh-calendar-eyebrow">Als Nächstes</Typography>
        {upcoming.length ? (
          <Stack spacing={1.2} mt={1.5}>
            {upcoming.map(event => (
              <EventCard key={event.id} event={event} compact={false} canManage={canManage} onOpen={() => onOpen(event)} />
            ))}
          </Stack>
        ) : (
          <Stack spacing={1} mt={1.5}>
            <Typography component="h2" className="fh-calendar-side-title">Heute ist Raum für euch.</Typography>
            <Typography color="text.secondary">Keine weiteren Termine im Kalender.</Typography>
          </Stack>
        )}
      </Box>

      <Box className="fh-calendar-mini-month">
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Typography variant="h6">{monthTitleFormatter.format(new Date())}</Typography>
          <CalendarMonthRounded color="action" />
        </Stack>
        <MiniCalendar />
      </Box>

      <Box className="fh-calendar-sources">
        <Typography variant="overline">Kalender</Typography>
        <Divider sx={{ my: 1 }} />
        {calendars.slice(0, 5).map(calendar => (
          <Stack key={calendar.id} direction="row" alignItems="center" gap={1} py={0.7}>
            <EventRounded fontSize="small" color="action" />
            <Typography noWrap>{calendar.name}</Typography>
          </Stack>
        ))}
        {canManage && <Button size="small" endIcon={<ChevronRightRounded />} sx={{ mt: 1 }}>Kalender verwalten</Button>}
      </Box>
    </Box>
  );
}

function MiniCalendar() {
  const today = new Date();
  const days = Array.from({ length: 28 }, (_, index) => index + 1);
  return (
    <Box className="fh-mini-grid" aria-label={`Monat ${fullDayFormatter.format(today)}`}>
      {days.map(day => <Box key={day} className={day === today.getDate() ? 'is-today' : undefined}>{day}</Box>)}
    </Box>
  );
}
