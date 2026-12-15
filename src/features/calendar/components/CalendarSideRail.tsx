import { ChevronLeftRounded, ChevronRightRounded, EventRounded } from '@mui/icons-material';
import { Box, Button, Divider, IconButton, Stack, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import type { CalendarEvent, FamilyCalendar } from '../types/calendar';
import { addDays, daysBetween, endOfMonth, fullDayFormatter, isSameDay, isSameMonth, monthTitleFormatter, startOfMonth, startOfWeek, weekdayLabels } from '../utils/calendarDates';
import { EventCard } from './EventCard';

interface CalendarSideRailProps {
  events: CalendarEvent[];
  calendars: FamilyCalendar[];
  month: Date;
  canManage: boolean;
  onOpen: (event: CalendarEvent) => void;
  onSelectDay: (day: Date) => void;
  onMonthChange: (direction: -1 | 1) => void;
}

export function CalendarSideRail({ events, calendars, month, canManage, onOpen, onSelectDay, onMonthChange }: CalendarSideRailProps) {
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
          <IconButton size="small" onClick={() => onMonthChange(-1)} aria-label="Vorheriger Monat"><ChevronLeftRounded /></IconButton>
          <Typography variant="h6" sx={{ textTransform: 'capitalize' }}>{monthTitleFormatter.format(month)}</Typography>
          <IconButton size="small" onClick={() => onMonthChange(1)} aria-label="Nächster Monat"><ChevronRightRounded /></IconButton>
        </Stack>
        <MiniCalendar month={month} events={events} onSelectDay={onSelectDay} />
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
        {canManage && <Button component={Link} to="/admin" size="small" endIcon={<ChevronRightRounded />} sx={{ mt: 1 }}>Kalender verwalten</Button>}
      </Box>
    </Box>
  );
}

function MiniCalendar({ month, events, onSelectDay }: { month: Date; events: CalendarEvent[]; onSelectDay: (day: Date) => void }) {
  const monthStart = startOfMonth(month);
  const days = daysBetween(startOfWeek(monthStart), addDays(startOfWeek(endOfMonth(month)), 7));
  const today = new Date();
  return (
    <Box className="fh-mini-grid" aria-label={`Monat ${fullDayFormatter.format(month)}`}>
      {weekdayLabels.map(label => <Typography key={label} component="span" variant="caption" fontWeight={800}>{label}</Typography>)}
      {days.map(day => {
        const dayEvents = events.filter(event => isSameDay(day, new Date(event.startsAt)) || (new Date(event.startsAt) < addDays(day, 1) && new Date(event.endsAt) > day));
        const isToday = isSameDay(day, today);
        return <Box component="button" type="button" key={day.toISOString()} className={`${isToday ? 'is-today ' : ''}${isSameMonth(day, month) ? '' : 'is-outside'}`} onClick={() => onSelectDay(day)} aria-label={`${fullDayFormatter.format(day)}, ${dayEvents.length} Termine`}><span>{day.getDate()}</span>{dayEvents.length > 0 && <i aria-hidden="true" />}</Box>;
      })}
    </Box>
  );
}
