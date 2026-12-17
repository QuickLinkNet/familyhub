import { BookmarkAddedRounded, BookmarkAddRounded, ChevronLeftRounded, ChevronRightRounded, LinkRounded } from '@mui/icons-material';
import { Box, Button, Divider, IconButton, Stack, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import type { CalendarEvent, FamilyCalendar } from '../types/calendar';
import { addDays, daysBetween, endOfMonth, fullDayFormatter, isSameDay, isSameMonth, monthTitleFormatter, startOfMonth, startOfWeek, weekdayLabels } from '../utils/calendarDates';
import { NextUpCard } from './NextUpCard';

interface CalendarSideRailProps {
  events: CalendarEvent[];
  calendars: FamilyCalendar[];
  month: Date;
  canManage: boolean;
  canAdministerCalendars: boolean;
  calendarIds: string[];
  defaultSaved: boolean;
  savingDefault: boolean;
  onCalendarsChange: (ids: string[]) => void;
  onSaveDefault: () => void;
  onOpen: (event: CalendarEvent) => void;
  onSelectDay: (day: Date) => void;
  onMonthChange: (direction: -1 | 1) => void;
}

export function CalendarSideRail({ events, calendars, month, canManage, canAdministerCalendars, calendarIds, defaultSaved, savingDefault, onCalendarsChange, onSaveDefault, onOpen, onSelectDay, onMonthChange }: CalendarSideRailProps) {
  const upcoming = [...events]
    .filter(event => !event.allDay && new Date(event.startsAt) >= new Date())
    .sort((left, right) => left.startsAt.localeCompare(right.startsAt))
    .slice(0, 1);
  const toggleCalendar = (id: string) => {
    if (calendarIds.length === 0) {
      onCalendarsChange(calendars.map(calendar => calendar.id).filter(calendarId => calendarId !== id));
      return;
    }
    const next = calendarIds.includes(id) ? calendarIds.filter(calendarId => calendarId !== id) : [...calendarIds, id];
    onCalendarsChange(next.length === calendars.length ? [] : next);
  };

  return (
    <Box className="fh-calendar-side-rail">
      <Box className="fh-calendar-next-up">
        <Typography className="fh-calendar-eyebrow">Als Nächstes</Typography>
        {upcoming.length ? (
          <NextUpCard event={upcoming[0]} canManage={canManage} onOpen={() => onOpen(upcoming[0])} />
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
        {calendars.map(calendar => {
          const active = calendarIds.length === 0 || calendarIds.includes(calendar.id);
          return <Button key={calendar.id} className="fh-calendar-source-row" aria-pressed={active} onClick={() => toggleCalendar(calendar.id)}>
            <Box className={`fh-calendar-source-swatch${active ? ' is-active' : ''}`} sx={{ '--fh-calendar-color': calendar.color }} />
            <Box minWidth={0} flex={1} textAlign="left"><Typography noWrap fontWeight={800}>{calendar.name}</Typography><Typography variant="caption" color="text.secondary">{calendarTypeLabel(calendar)}</Typography></Box>
            {(calendar.type === 'EXTERNAL' || calendar.type === 'GOOGLE') && <LinkRounded fontSize="small" />}
          </Button>;
        })}
        <Button size="small" startIcon={defaultSaved ? <BookmarkAddedRounded /> : <BookmarkAddRounded />} disabled={defaultSaved || savingDefault} onClick={onSaveDefault}>{savingDefault ? 'Wird gespeichert …' : defaultSaved ? 'Standard' : 'Als Standard merken'}</Button>
        {canAdministerCalendars && <Button component={Link} to="/admin?feld=google" size="small" endIcon={<ChevronRightRounded />}>Verwalten</Button>}
      </Box>
    </Box>
  );
}

function calendarTypeLabel(calendar: FamilyCalendar) {
  if (calendar.type === 'GOOGLE') return 'Google · ohne Personen';
  if (calendar.type === 'EXTERNAL') return 'Abo · nur lesen';
  if (calendar.type === 'PERSONAL') return 'Persönlich';
  return calendar.ownerMember ? 'Persönlich' : 'Gemeinsam';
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
