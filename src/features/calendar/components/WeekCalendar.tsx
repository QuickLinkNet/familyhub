import { AddRounded, ScheduleRounded } from '@mui/icons-material';
import { Box, IconButton, Stack, Typography } from '@mui/material';
import type { CalendarEvent } from '../types/calendar';
import { dayFormatter, eventsOnDay, isSameDay } from '../utils/calendarDates';
import { EventCard } from './EventCard';

interface WeekCalendarProps { days: Date[]; events: CalendarEvent[]; canManage: boolean; onCreate: (day: Date) => void; onOpen: (event: CalendarEvent) => void; }
const hours = Array.from({ length: 15 }, (_, index) => index + 7);

export function WeekCalendar({ days, events, canManage, onCreate, onOpen }: WeekCalendarProps) {
  return (
    <>
      <Box className="fh-week-calendar" component="section" aria-label="Wochenkalender">
        <Box className="fh-week-corner"><ScheduleRounded /></Box>
        <Box className="fh-week-day-heads">{days.map(day => <DayHeading key={day.toISOString()} day={day} canManage={canManage} onCreate={onCreate} />)}</Box>
        <Box className="fh-week-all-day-label">Ganztägig</Box>
        <Box className="fh-week-all-day">{days.map(day => <DayLane key={day.toISOString()} day={day} events={eventsOnDay(events, day).filter(event => event.allDay)} canManage={canManage} onOpen={onOpen} />)}</Box>
        <Box className="fh-week-hours">{hours.map(hour => <Typography key={hour} variant="caption">{hour}:00</Typography>)}</Box>
        <Box className="fh-week-grid">{days.map(day => <TimeLane key={day.toISOString()} day={day} events={eventsOnDay(events, day).filter(event => !event.allDay)} canManage={canManage} onOpen={onOpen} />)}</Box>
      </Box>
      <MobileAgenda days={days} events={events} canManage={canManage} onCreate={onCreate} onOpen={onOpen} />
    </>
  );
}

function MobileAgenda({ days, events, canManage, onCreate, onOpen }: WeekCalendarProps) {
  return <Box className="fh-calendar-mobile-agenda" component="section" aria-label="Termine der Woche">{days.map(day => {
    const dayEvents = eventsOnDay(events, day);
    return <Box className={isSameDay(day, new Date()) ? 'fh-mobile-day is-today' : 'fh-mobile-day'} key={day.toISOString()}><Stack direction="row" justifyContent="space-between" alignItems="center"><Typography variant="overline">{dayFormatter.format(day)}</Typography>{canManage && <IconButton size="small" onClick={() => onCreate(day)} aria-label="Termin hinzufügen"><AddRounded fontSize="small" /></IconButton>}</Stack>{dayEvents.length ? dayEvents.map(event => <EventCard key={event.id} event={event} day={day} compact canManage={canManage} onOpen={() => onOpen(event)} />) : <Typography variant="body2" color="text.secondary">Noch kein Termin</Typography>}</Box>;
  })}</Box>;
}

function DayHeading({ day, canManage, onCreate }: { day: Date; canManage: boolean; onCreate: (day: Date) => void }) {
  const today = isSameDay(day, new Date());
  return <Box className={today ? 'fh-week-day-heading is-today' : 'fh-week-day-heading'}><Typography variant="overline">{dayFormatter.format(day)}</Typography>{canManage && <IconButton size="small" aria-label={`Termin am ${dayFormatter.format(day)} hinzufügen`} onClick={() => onCreate(day)}><AddRounded fontSize="small" /></IconButton>}</Box>;
}

function DayLane({ day, events, canManage, onOpen }: { day: Date; events: CalendarEvent[]; canManage: boolean; onOpen: (event: CalendarEvent) => void }) {
  return <Box className="fh-week-lane">{events.map(event => <EventCard key={event.id} event={event} day={day} canManage={canManage} compact onOpen={() => onOpen(event)} />)}</Box>;
}

function TimeLane({ day, events, canManage, onOpen }: { day: Date; events: CalendarEvent[]; canManage: boolean; onOpen: (event: CalendarEvent) => void }) {
  return <Box className="fh-week-time-lane"><Stack spacing={0.75}>{events.map(event => <EventCard key={event.id} event={event} day={day} canManage={canManage} compact onOpen={() => onOpen(event)} />)}</Stack></Box>;
}
