import { AddRounded, ScheduleRounded } from '@mui/icons-material';
import { Box, Button, Card, CardContent, Chip, Stack, Typography } from '@mui/material';
import type { CalendarEvent } from '../types/calendar';
import { addDays, eventsOnDay, fullDayFormatter, isSameDay, timeFormatter } from '../utils/calendarDates';
import { EventCard } from './EventCard';
import { NowIndicator } from './NowIndicator';

interface TimelineCalendarProps {
  day: Date;
  events: CalendarEvent[];
  canManage: boolean;
  onCreate: (day: Date) => void;
  onOpen: (event: CalendarEvent) => void;
}

interface TimelineColumn { id: string; label: string; events: CalendarEvent[]; }

const hours = Array.from({ length: 15 }, (_, index) => index + 7);

function timelineColumns(events: CalendarEvent[]): TimelineColumn[] {
  const columns = new Map<string, TimelineColumn>();
  for (const event of events) {
    const members = event.members.length ? event.members : [{ id: event.calendar.id, name: event.calendar.name, color: event.calendar.color }];
    for (const member of members) {
      const column = columns.get(member.id) ?? { id: member.id, label: member.name, events: [] };
      if (!column.events.some(item => item.id === event.id)) column.events.push(event);
      columns.set(member.id, column);
    }
  }
  return [...columns.values()].slice(0, 6);
}

function overlapsHour(event: CalendarEvent, day: Date, hour: number) {
  const start = new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour);
  const end = addDays(start, 0);
  end.setHours(hour + 1);
  return new Date(event.startsAt) < end && new Date(event.endsAt) > start;
}

export function TimelineCalendar({ day, events, canManage, onCreate, onOpen }: TimelineCalendarProps) {
  const dayEvents = eventsOnDay(events, day).sort((left, right) => left.startsAt.localeCompare(right.startsAt));
  const allDay = dayEvents.filter(event => event.allDay);
  const scheduled = dayEvents.filter(event => !event.allDay);
  const columns = timelineColumns(scheduled);
  const now = new Date();
  const isToday = isSameDay(day, now);

  return (
    <Card component="section" className="fh-calendar-timeline">
      <CardContent sx={{ p: { xs: 2, sm: 3 }, '&:last-child': { pb: { xs: 2, sm: 3 } } }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'stretch', sm: 'center' }} gap={1.5} mb={2.5}>
          <Box><Typography variant="overline" color="primary.main" fontWeight={800}>Zeitleiste · wer macht was?</Typography><Typography component="h2" variant="h5" sx={{ textTransform: 'capitalize' }}>{fullDayFormatter.format(day)}</Typography></Box>
          {canManage && <Button variant="contained" startIcon={<AddRounded />} onClick={() => onCreate(day)}>Termin anlegen</Button>}
        </Stack>
        {allDay.length > 0 && <Stack spacing={1} className="fh-calendar-timeline-allday"><Typography variant="subtitle2">Ganztägig</Typography>{allDay.map(event => <EventCard key={event.id} event={event} day={day} canManage={canManage} onOpen={() => onOpen(event)} />)}</Stack>}
        {columns.length === 0 ? <Stack alignItems="center" py={5} spacing={1} color="text.secondary"><ScheduleRounded sx={{ fontSize: 44 }} /><Typography fontWeight={700}>Noch nichts geplant.</Typography><Typography variant="body2">Dieser Tag hat Raum für gemeinsame Pläne.</Typography></Stack> : (
          <Box className="fh-calendar-timeline-grid" role="grid" sx={{ '--fh-timeline-columns': columns.length }} aria-label={`Zeitleiste für ${fullDayFormatter.format(day)}`}>
            <Box className="fh-calendar-timeline-head" role="row"><span role="columnheader" />{columns.map(column => <Typography key={column.id} role="columnheader" variant="subtitle2" noWrap>{column.label}</Typography>)}</Box>
            <Box className="fh-calendar-timeline-body"><NowIndicator day={day} />{hours.map(hour => <Box className="fh-calendar-timeline-row" role="row" key={hour}><Typography variant="caption" role="rowheader" className="fh-calendar-timeline-hour">{String(hour).padStart(2, '0')}:00</Typography>{columns.map(column => <Box className="fh-calendar-timeline-cell" role="gridcell" key={`${hour}-${column.id}`}>{column.events.filter(event => overlapsHour(event, day, hour)).map(event => <EventCard key={event.id} event={event} day={day} canManage={canManage} onOpen={() => onOpen(event)} compact />)}</Box>)}</Box>)}</Box>
          </Box>
        )}
        {isToday && <Chip className="fh-calendar-timeline-now" icon={<ScheduleRounded />} label={`Jetzt ${timeFormatter.format(now)}`} size="small" color="primary" />}
      </CardContent>
    </Card>
  );
}
