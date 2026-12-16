import { Box } from '@mui/material';
import type { CalendarEvent, FamilyCalendar } from '../types/calendar';
import type { CalendarView } from './CalendarHeader';
import { CalendarLoadingGrid } from './CalendarLoadingGrid';
import { CalendarSideRail } from './CalendarSideRail';
import { DayCalendar } from './DayCalendar';
import { FiveDayCalendar } from './FiveDayCalendar';
import { MonthCalendar } from './MonthCalendar';
import { TimelineCalendar } from './TimelineCalendar';
import { WeekCalendar } from './WeekCalendar';

interface CalendarSurfaceProps {
  view: CalendarView; cursor: Date; days: Date[]; monthStart: Date; events: CalendarEvent[]; calendars: FamilyCalendar[];
  selectedDay: Date; canManage: boolean; canAdministerCalendars: boolean; loading: boolean; calendarIds: string[]; defaultSaved: boolean; savingDefault: boolean;
  onCalendarsChange: (ids: string[]) => void; onSaveDefault: () => void; onSelectDay: (day: Date) => void; onCreate: (day?: Date) => void; onOpen: (event: CalendarEvent) => void; onMonthChange: (direction: -1 | 1) => void;
}

export function CalendarSurface({ view, cursor, days, monthStart, events, calendars, selectedDay, canManage, canAdministerCalendars, loading, calendarIds, defaultSaved, savingDefault, onCalendarsChange, onSaveDefault, onSelectDay, onCreate, onOpen, onMonthChange }: CalendarSurfaceProps) {
  return <Box className="fh-calendar-layout"><Box className="fh-calendar-primary">{loading ? <CalendarLoadingGrid days={days} view={view} /> : <CalendarViewContent view={view} cursor={cursor} days={days} monthStart={monthStart} events={events} selectedDay={selectedDay} canManage={canManage} onSelectDay={onSelectDay} onCreate={onCreate} onOpen={onOpen} onMonthChange={onMonthChange} />}</Box>{!loading && <CalendarSideRail events={events} calendars={calendars} month={monthStart} canManage={canManage} canAdministerCalendars={canAdministerCalendars} calendarIds={calendarIds} defaultSaved={defaultSaved} savingDefault={savingDefault} onCalendarsChange={onCalendarsChange} onSaveDefault={onSaveDefault} onOpen={onOpen} onSelectDay={onSelectDay} onMonthChange={onMonthChange} />}</Box>;
}

function CalendarViewContent(props: Omit<CalendarSurfaceProps, 'loading' | 'calendars' | 'canAdministerCalendars' | 'calendarIds' | 'defaultSaved' | 'savingDefault' | 'onCalendarsChange' | 'onSaveDefault'>) {
  const { view, cursor, days, monthStart, events, selectedDay, canManage, onSelectDay, onCreate, onOpen } = props;
  if (view === 'day') return <DayCalendar day={cursor} events={events} canManage={canManage} onCreate={onCreate} onOpen={onOpen} onSelectDay={onSelectDay} />;
  if (view === 'timeline') return <TimelineCalendar day={cursor} events={events} canManage={canManage} onCreate={onCreate} onOpen={onOpen} />;
  if (view === 'five-day') return <FiveDayCalendar days={days} events={events} canManage={canManage} onCreate={onCreate} onOpen={onOpen} />;
  if (view === 'week') return <WeekCalendar days={days} events={events} canManage={canManage} onCreate={onCreate} onOpen={onOpen} />;
  return <MonthCalendar days={days} month={monthStart} events={events} selectedDay={selectedDay} canManage={canManage} onSelectDay={onSelectDay} onCreate={onCreate} onOpen={onOpen} />;
}
