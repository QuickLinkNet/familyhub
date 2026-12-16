import { AddRounded } from '@mui/icons-material';
import { Box, ButtonBase, Card, CardContent, IconButton, Stack, Typography } from '@mui/material';
import type { CalendarEvent } from '../types/calendar';
import { dayFormatter, eventsOnDay, fullDayFormatter, isSameDay, isSameMonth, weekdayLabels } from '../utils/calendarDates';
import { eventColorGradient } from '../utils/eventColors';
import { EventCard } from './EventCard';

interface MonthCalendarProps {
  days: Date[];
  month: Date;
  events: CalendarEvent[];
  selectedDay: Date;
  canManage: boolean;
  onSelectDay: (day: Date) => void;
  onCreate: (day: Date) => void;
  onOpen: (event: CalendarEvent) => void;
}

export function MonthCalendar(props: MonthCalendarProps) {
  const { days, month, events, selectedDay, canManage, onSelectDay, onCreate, onOpen } = props;
  const selectedEvents = eventsOnDay(events, selectedDay);
  return <Stack spacing={2}>
    <DesktopMonthGrid days={days} month={month} events={events} canManage={canManage} onCreate={onCreate} onOpen={onOpen} />
    <MobileMonthGrid days={days} month={month} events={events} selectedDay={selectedDay} selectedEvents={selectedEvents} canManage={canManage} onSelectDay={onSelectDay} onCreate={onCreate} onOpen={onOpen} />
  </Stack>;
}

type MonthGridProps = Omit<MonthCalendarProps, 'selectedDay' | 'onSelectDay'>;

function DesktopMonthGrid({ days, month, events, canManage, onCreate, onOpen }: MonthGridProps) {
  return <Box className="fh-month-grid" component="section" role="grid" aria-label={`Monat ${monthTitle(month)}`}>
    {weekdayLabels.map(label => <Typography key={label} component="span" role="columnheader" className="fh-month-weekday">{label}</Typography>)}
    {days.map(day => {
      const dayEvents = eventsOnDay(events, day);
      const today = isSameDay(day, new Date());
      return <Box key={day.toISOString()} className={`fh-month-cell${today ? ' is-today' : ''}${isSameMonth(day, month) ? '' : ' is-outside'}`} component="section" role="gridcell" aria-label={fullDayFormatter.format(day)}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" className="fh-month-cell-head">
          <Typography component="span" className="fh-month-cell-date" aria-current={today ? 'date' : undefined}>{day.getDate()}</Typography>
          {canManage && <IconButton size="small" aria-label={`Termin am ${dayFormatter.format(day)} hinzufügen`} onClick={() => onCreate(day)}><AddRounded fontSize="small" /></IconButton>}
        </Stack>
        <Stack spacing={0.5} className="fh-month-events">
          {dayEvents.slice(0, 3).map(event => <EventCard key={event.id} event={event} day={day} canManage={canManage} compact onOpen={() => onOpen(event)} />)}
          {dayEvents.length > 3 && <Typography className="fh-month-more">+{dayEvents.length - 3} weitere</Typography>}
        </Stack>
      </Box>;
    })}
  </Box>;
}

function monthTitle(month: Date) {
  return new Intl.DateTimeFormat('de-DE', { month: 'long', year: 'numeric' }).format(month);
}

interface MobileMonthGridProps extends MonthCalendarProps { selectedEvents: CalendarEvent[]; }

function MobileMonthGrid({ days, month, events, selectedDay, selectedEvents, canManage, onSelectDay, onCreate, onOpen }: MobileMonthGridProps) {
  return <Box className="fh-mobile-month" component="section">
    <Card className="fh-month-card"><CardContent sx={{ p: 1.25, '&:last-child': { pb: 1.25 } }}>
      <Box className="fh-month-mobile-grid" role="grid" aria-label={`Monat ${monthTitle(month)}`}>
        {weekdayLabels.map(label => <Typography key={label} component="span" role="columnheader" className="fh-month-weekday">{label}</Typography>)}
        {days.map(day => {
          const dayEvents = eventsOnDay(events, day);
          const today = isSameDay(day, new Date());
          const selected = isSameDay(day, selectedDay);
          return <ButtonBase key={day.toISOString()} className={`fh-month-mobile-day${today ? ' is-today' : ''}${selected ? ' is-selected' : ''}${isSameMonth(day, month) ? '' : ' is-outside'}`} aria-label={`${fullDayFormatter.format(day)}, ${dayEvents.length} ${dayEvents.length === 1 ? 'Termin' : 'Termine'}`} aria-pressed={selected} onClick={() => onSelectDay(day)}>
            <Typography component="span" className="fh-month-cell-date" aria-current={today ? 'date' : undefined}>{day.getDate()}</Typography>
            <Stack direction="row" gap={0.35} minHeight={6}>{dayEvents.slice(0, 3).map(event => <Box key={event.id} className="fh-month-event-dot" sx={{ background: eventColorGradient(event, 'to right') }} />)}</Stack>
          </ButtonBase>;
        })}
      </Box>
    </CardContent></Card>
    <Card className="fh-month-agenda"><CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.5}>
        <Typography variant="h6" sx={{ textTransform: 'capitalize' }}>{fullDayFormatter.format(selectedDay)}</Typography>
        {canManage && <IconButton aria-label={`Termin am ${dayFormatter.format(selectedDay)} hinzufügen`} onClick={() => onCreate(selectedDay)}><AddRounded /></IconButton>}
      </Stack>
      <Stack spacing={1}>{selectedEvents.length === 0 && <Typography color="text.secondary">Keine Termine an diesem Tag.</Typography>}{selectedEvents.map(event => <EventCard key={event.id} event={event} day={selectedDay} canManage={canManage} onOpen={() => onOpen(event)} />)}</Stack>
    </CardContent></Card>
  </Box>;
}
