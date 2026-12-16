import { ScheduleRounded } from '@mui/icons-material';
import { Box, Stack, Typography } from '@mui/material';
import type { MouseEvent } from 'react';
import type { CalendarEvent } from '../types/calendar';
import { addDays, dayFormatter, eventsOnDay, isSameDay, startOfDay, weekdayLabels } from '../utils/calendarDates';
import { EventCard } from './EventCard';
import { NowIndicator } from './NowIndicator';

interface WeekCalendarProps { days: Date[]; events: CalendarEvent[]; canManage: boolean; onCreate: (day: Date) => void; onOpen: (event: CalendarEvent) => void; }
const hours = Array.from({ length: 15 }, (_, index) => index + 7);

export function WeekCalendar({ days, events, canManage, onCreate, onOpen }: WeekCalendarProps) {
  return (
    <>
      <Box className="fh-week-calendar" component="section" role="grid" aria-label="Wochenkalender">
        <Box className="fh-week-corner"><ScheduleRounded /></Box>
        <Box className="fh-week-day-heads">{days.map(day => <DayHeading key={day.toISOString()} day={day} count={eventsOnDay(events, day).length} />)}</Box>
        <Box className="fh-week-all-day-label">Ganztägig</Box>
        <AllDayLane days={days} events={events.filter(event => event.allDay)} canManage={canManage} onOpen={onOpen} />
        <Box className="fh-week-hours">{hours.map(hour => <Typography key={hour} variant="caption">{hour}:00</Typography>)}</Box>
        <Box className="fh-week-grid">{days.map(day => <TimeLane key={day.toISOString()} day={day} events={eventsOnDay(events, day).filter(event => !event.allDay)} canManage={canManage} onCreate={onCreate} onOpen={onOpen} />)}</Box>
      </Box>
      <MobileAgenda days={days} events={events} canManage={canManage} onCreate={onCreate} onOpen={onOpen} />
    </>
  );
}

function MobileAgenda({ days, events, canManage, onOpen }: WeekCalendarProps) {
  return <Box className="fh-calendar-mobile-agenda" component="section" aria-label="Termine der Woche">{days.map(day => {
    const dayEvents = eventsOnDay(events, day);
    return <Box className={isSameDay(day, new Date()) ? 'fh-mobile-day is-today' : 'fh-mobile-day'} key={day.toISOString()}><Stack direction="row" justifyContent="space-between" alignItems="center"><Typography variant="overline">{dayFormatter.format(day)}</Typography></Stack>{dayEvents.length ? dayEvents.map(event => <EventCard key={event.id} event={event} day={day} compact canManage={canManage} onOpen={() => onOpen(event)} />) : <Typography variant="body2" color="text.secondary">Noch kein Termin</Typography>}</Box>;
  })}</Box>;
}

function DayHeading({ day, count }: { day: Date; count: number }) {
  const today = isSameDay(day, new Date());
  const weekday = weekdayLabels[(day.getDay() + 6) % 7];
  return <Box className={today ? 'fh-week-day-heading is-today' : 'fh-week-day-heading'} role="columnheader" aria-label={`${dayFormatter.format(day)}, ${count} Termine`}><Typography className="fh-week-day-name">{weekday}</Typography><Typography className="fh-week-day-number">{day.getDate()}</Typography><Typography className="fh-week-day-count">{count}</Typography></Box>;
}

function AllDayLane({ days, events, canManage, onOpen }: { days: Date[]; events: CalendarEvent[]; canManage: boolean; onOpen: (event: CalendarEvent) => void }) {
  const bars = layoutAllDayEvents(days, events);
  const laneCount = bars.reduce((max, bar) => Math.max(max, bar.lane + 1), 0);
  const height = Math.max(54, laneCount * 32 + 10);
  return (
    <Box className="fh-week-all-day" sx={{ minHeight: height }}>
      <Box className="fh-week-all-day-days" aria-hidden="true">{days.map(day => <Box className="fh-week-lane" key={day.toISOString()} />)}</Box>
      <Box className="fh-week-all-day-events" sx={{ minHeight: height }}>
        {bars.map(bar => <Box className="fh-week-all-day-event" key={bar.event.id} sx={{ left: `${bar.startIndex * 100 / 7}%`, width: `${(bar.endIndex - bar.startIndex) * 100 / 7}%`, top: 5 + bar.lane * 32 }}><EventCard event={bar.event} day={bar.startDay} canManage={canManage} compact onOpen={() => onOpen(bar.event)} /></Box>)}
      </Box>
    </Box>
  );
}

function TimeLane({ day, events, canManage, onCreate, onOpen }: { day: Date; events: CalendarEvent[]; canManage: boolean; onCreate: (day: Date) => void; onOpen: (event: CalendarEvent) => void }) {
  const positioned = layoutTimedEvents(day, events);
  const createAtPosition = (click: MouseEvent<HTMLDivElement>) => {
    if (!canManage || click.target !== click.currentTarget) return;
    const bounds = click.currentTarget.getBoundingClientRect();
    const minutes = Math.round((7 * 60 + (click.clientY - bounds.top) / bounds.height * 15 * 60) / 30) * 30;
    const start = new Date(day);
    start.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
    onCreate(start);
  };
  return <Box className="fh-week-time-lane" onClick={createAtPosition}><NowIndicator day={day} />{positioned.map(item => <Box className="fh-week-time-event" key={item.event.id} sx={{ top: `${item.top}%`, height: `${item.height}%`, left: `calc(${item.column * 100 / item.columns}% + 3px)`, width: `calc(${100 / item.columns}% - 6px)` }}><EventCard event={item.event} day={day} canManage={canManage} compact onOpen={() => onOpen(item.event)} /></Box>)}</Box>;
}

interface TimedPosition { event: CalendarEvent; top: number; height: number; column: number; columns: number; }

function layoutTimedEvents(day: Date, events: CalendarEvent[]): TimedPosition[] {
  const dayStart = startOfDay(day).getTime();
  const dayEnd = addDays(day, 1).getTime();
  const rangeStart = 7 * 60;
  const rangeEnd = 22 * 60;
  const intervals = events.map(event => {
    const start = Math.max(dayStart, new Date(event.startsAt).getTime());
    const end = Math.min(dayEnd, new Date(event.endsAt).getTime());
    const startMinutes = (start - dayStart) / 60000;
    const endMinutes = Math.max(startMinutes + 30, (end - dayStart) / 60000);
    return { event, start: Math.max(rangeStart, startMinutes), end: Math.min(rangeEnd, endMinutes) };
  }).filter(item => item.end > rangeStart && item.start < rangeEnd).sort((left, right) => left.start - right.start || right.end - left.end);
  const columns: number[] = [];
  const positioned = intervals.map(item => {
    let column = columns.findIndex(end => end <= item.start);
    if (column < 0) { column = columns.length; columns.push(item.end); } else columns[column] = item.end;
    return { ...item, column };
  });
  const totalColumns = Math.max(1, columns.length);
  return positioned.map(item => ({ event: item.event, column: item.column, columns: totalColumns, top: (item.start - rangeStart) / (rangeEnd - rangeStart) * 100, height: Math.max(5, (item.end - item.start) / (rangeEnd - rangeStart) * 100) }));
}

interface AllDayPosition { event: CalendarEvent; startIndex: number; endIndex: number; lane: number; startDay: Date; }

function layoutAllDayEvents(days: Date[], events: CalendarEvent[]): AllDayPosition[] {
  if (!days.length) return [];
  const weekStart = startOfDay(days[0]).getTime();
  const weekEnd = addDays(days[days.length - 1], 1).getTime();
  const bars = events.map(event => {
    const start = Math.max(weekStart, new Date(event.startsAt).getTime());
    const end = Math.min(weekEnd, new Date(event.endsAt).getTime());
    const startIndex = Math.max(0, Math.floor((start - weekStart) / 86400000));
    const endIndex = Math.min(days.length, Math.max(startIndex + 1, Math.ceil((end - weekStart) / 86400000)));
    return { event, startIndex, endIndex, startDay: days[startIndex] };
  }).filter(bar => bar.startIndex < days.length && bar.endIndex > bar.startIndex).sort((left, right) => left.startIndex - right.startIndex || right.endIndex - left.endIndex);
  const laneEnds: number[] = [];
  return bars.map(bar => {
    let lane = laneEnds.findIndex(end => end <= bar.startIndex);
    if (lane < 0) { lane = laneEnds.length; laneEnds.push(bar.endIndex); } else laneEnds[lane] = bar.endIndex;
    return { ...bar, lane };
  });
}
