import { useEffect, useMemo, useRef, useState } from 'react';
import { Stack } from '@mui/material';
import { EventAvailableRounded } from '@mui/icons-material';
import { useSearchParams } from 'react-router-dom';
import { useAppearance } from '../../../app/providers/AppearanceProvider';
import { EmptyStateCard } from '../../../components/molecules/EmptyStateCard';
import { useAuthSession } from '../../auth/hooks/useAuth';
import { useFamilyMembers } from '../../family/hooks/useFamilyMembers';
import { useProfilePreferences, useUpdateProfilePreferences } from '../../preferences/hooks/useProfilePreferences';
import { CalendarHeader, type CalendarView } from '../components/CalendarHeader';
import { CalendarSurface } from '../components/CalendarSurface';
import { CalendarOverlays } from '../components/CalendarOverlays';
import { CalendarStatus } from '../components/CalendarStatus';
import { CalendarToolbar } from '../components/CalendarToolbar';
import { useCalendarEvents, useCalendars } from '../hooks/useCalendar';
import { useCalendarKeyboard } from '../hooks/useCalendarKeyboard';
import { useDeferredCalendarDelete } from '../hooks/useDeferredCalendarDelete';
import type { CalendarEvent } from '../types/calendar';
import { addDays, daysBetween, endOfMonth, fullDayFormatter, isSameDay, isSameMonth, monthFormatter, monthTitleFormatter, startOfDay, startOfMonth, startOfWeek } from '../utils/calendarDates';
import { eventMatchesSearch } from '../utils/calendarSearch';
import { preferenceFromView, viewFromPreference } from '../utils/calendarPreferences';
import { initialCalendarView, isoWeekNumber, periodNounForView, sameIds } from '../utils/calendarPageState';
export function CalendarPage() {
  const { presetId } = useAppearance();
  const isAtelier = presetId === 'atelier';
  const [view, setView] = useState<CalendarView>(initialCalendarView);
  const [cursor, setCursor] = useState(() => startOfDay(new Date()));
  const [selectedDay, setSelectedDay] = useState(() => startOfDay(new Date()));
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [previewEvent, setPreviewEvent] = useState<CalendarEvent | null>(null);
  const [prefillEvent, setPrefillEvent] = useState<CalendarEvent | null>(null);
  const [createDate, setCreateDate] = useState<Date | null>(null);
  const [memberIds, setMemberIds] = useState<string[]>([]);
  const [calendarIds, setCalendarIds] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [preferenceApplied, setPreferenceApplied] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const quickCreateHandled = useRef(false);
  const weekStart = startOfWeek(cursor);
  const weekEnd = addDays(weekStart, 7);
  const fiveDayEnd = addDays(cursor, 5);
  const monthStart = startOfMonth(cursor);
  const monthGridStart = startOfWeek(monthStart);
  const monthGridEnd = addDays(startOfWeek(endOfMonth(cursor)), 7);
  const periodStart = view === 'week' ? weekStart : view === 'month' ? monthGridStart : cursor;
  const periodEnd = view === 'day'
    ? addDays(cursor, 2)
    : view === 'timeline'
      ? addDays(cursor, 1)
    : view === 'five-day'
      ? fiveDayEnd
      : view === 'week' ? weekEnd : monthGridEnd;
  const events = useCalendarEvents(periodStart.toISOString(), periodEnd.toISOString());
  const calendars = useCalendars();
  const family = useFamilyMembers();
  const preferences = useProfilePreferences();
  const updatePreferences = useUpdateProfilePreferences();
  const session = useAuthSession();
  const deferredDelete = useDeferredCalendarDelete();
  const canManage = session.data?.user?.role === 'ADMIN' || session.data?.user?.role === 'PARENT';
  const canAdministerCalendars = session.data?.user?.role === 'ADMIN';
  const activeFamily = (family.data ?? []).filter(member => member.isActive);
  const days = daysBetween(periodStart, periodEnd);
  const calendarOptions = useMemo(() => {
    const options = new Map<string, { id: string; name: string; color: string }>();
    for (const calendar of calendars.data ?? []) options.set(calendar.id, calendar);
    for (const event of events.data ?? []) options.set(event.calendar.id, event.calendar);
    return [...options.values()];
  }, [calendars.data, events.data]);
  const calendarOwners = useMemo(() => new Map((calendars.data ?? []).map(calendar => [calendar.id, calendar.ownerMember?.id ?? null])), [calendars.data]);
  const visibleEvents = (events.data ?? []).filter(event => !deferredDelete.pendingIds.includes(event.seriesId ?? event.id));
  const chipFilteredEvents = visibleEvents.filter(event =>
    (calendarIds.length === 0 || calendarIds.includes(event.calendar.id))
    && (memberIds.length === 0
      || (event.members ?? []).some(member => memberIds.includes(member.id))
      || ((event.members ?? []).length === 0 && memberIds.includes(calendarOwners.get(event.calendar.id) ?? '')))
  );
  const filteredEvents = chipFilteredEvents.filter(event => eventMatchesSearch(event, search));
  const weekCount = filteredEvents.filter(event => new Date(event.startsAt) < weekEnd && new Date(event.endsAt) > weekStart).length;
  const todayCount = filteredEvents.filter(event => isSameDay(new Date(event.startsAt), new Date())).length;
  const searchActive = search.trim().length > 0; const filtersActive = memberIds.length > 0 || calendarIds.length > 0 || searchActive;
  const savedView = viewFromPreference[preferences.data?.calendarView ?? 'MONTH'];
  const defaultSaved = preferences.data !== undefined
    && view === savedView
    && sameIds(memberIds, preferences.data.calendarMemberIds ?? [])
    && sameIds(calendarIds, preferences.data.calendarIds ?? []);
  const periodLabel = view === 'day' || view === 'timeline'
    ? fullDayFormatter.format(cursor)
    : view === 'five-day'
      ? `${monthFormatter.format(cursor)} – ${monthFormatter.format(addDays(fiveDayEnd, -1))}`
    : view === 'week'
      ? `${monthFormatter.format(weekStart)} – ${monthFormatter.format(addDays(weekEnd, -1))}`
      : monthTitleFormatter.format(monthStart);
  const periodNoun = periodNounForView(view);
  const titleAccent = view === 'day' || view === 'timeline'
    ? 'heute'
    : view === 'month'
      ? `im ${new Intl.DateTimeFormat('de-DE', { month: 'long' }).format(monthStart)}`
      : 'diese Woche';
  useEffect(() => {
    if (preferenceApplied || preferences.data === undefined) return;
    const preferredView = viewFromPreference[preferences.data.calendarView ?? 'MONTH'];
    setView(window.innerWidth < 600 && (preferredView === 'week' || preferredView === 'timeline') ? 'day' : preferredView);
    setMemberIds(preferences.data.calendarMemberIds ?? []);
    setCalendarIds(preferences.data.calendarIds ?? []);
    setPreferenceApplied(true);
  }, [preferenceApplied, preferences.data]);
  const openCreate = (day = new Date()) => {
    setPreviewEvent(null);
    setSelectedEvent(null);
    setPrefillEvent(null);
    setCreateDate(day);
  };
  useEffect(() => {
    if (searchParams.get('create') !== '1' || quickCreateHandled.current || !canManage || calendars.isLoading) return;
    quickCreateHandled.current = true;
    openCreate();
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('create');
    setSearchParams(nextParams, { replace: true });
  }, [canManage, calendars.isLoading, searchParams, setSearchParams]);
  const openEvent = (event: CalendarEvent) => {
    setCreateDate(null);
    setPreviewEvent(event);
  };
  const closeDialog = () => {
    setSelectedEvent(null);
    setPreviewEvent(null);
    setPrefillEvent(null);
    setCreateDate(null);
  };
  const editPreview = () => { if (!previewEvent) return; setSelectedEvent(previewEvent); setPreviewEvent(null); };
  const duplicatePreview = () => { if (!previewEvent) return; const start = new Date(previewEvent.startsAt); setPrefillEvent({ ...previewEvent, id: '', seriesId: null, seriesStartsAt: undefined, seriesEndsAt: undefined, title: `${previewEvent.title} (Kopie)`, startsAt: start.toISOString(), endsAt: new Date(previewEvent.endsAt).toISOString(), recurrence: null }); setCreateDate(start); setPreviewEvent(null); };
  const changeView = (nextView: CalendarView) => {
    setView(nextView);
    setSelectedDay(startOfDay(cursor));
  };
  const changePeriod = (direction: -1 | 1) => {
    if (view === 'day' || view === 'timeline') {
      setCursor(current => addDays(current, direction));
      return;
    }
    if (view === 'five-day') {
      setCursor(current => addDays(current, direction * 5));
      return;
    }
    if (view === 'week') {
      setCursor(current => addDays(current, direction * 7));
      return;
    }
    setCursor(current => {
      const next = new Date(current.getFullYear(), current.getMonth() + direction, 1);
      const today = startOfDay(new Date());
      setSelectedDay(isSameMonth(next, today) ? today : next);
      return next;
    });
  };
  const goToday = () => {
    const today = startOfDay(new Date());
    setCursor(today);
    setSelectedDay(today);
  };
  useCalendarKeyboard(canManage, cursor, goToday, openCreate);
  const selectDay = (day: Date) => {
    setSelectedDay(startOfDay(day));
    setCursor(startOfDay(day));
  };
  const changeMiniMonth = (direction: -1 | 1) => {
    const next = new Date(monthStart.getFullYear(), monthStart.getMonth() + direction, 1);
    setCursor(next);
    setSelectedDay(next);
  };
  const saveDefault = () => updatePreferences.mutate({
    calendarView: preferenceFromView[view],
    calendarMemberIds: memberIds,
    calendarIds
  });
  return (
    <Stack className={isAtelier ? 'fh-atelier-calendar-page' : undefined} spacing={{ xs: 2.5, md: 3.5 }}>
      <CalendarHeader view={view} canManage={canManage} weekNumber={isoWeekNumber(weekStart)} weekCount={weekCount} todayCount={todayCount} titleAccent={titleAccent} onViewChange={changeView} onCreate={() => openCreate()} />
      <CalendarToolbar view={view} periodLabel={periodLabel} members={activeFamily} calendars={calendarOptions} memberIds={memberIds} calendarIds={calendarIds} search={search} searchResultCount={filteredEvents.length} searchTotalCount={chipFilteredEvents.length} defaultSaved={defaultSaved} loadingDefault={preferences.isLoading} savingDefault={updatePreferences.isPending} onPrevious={() => changePeriod(-1)} onNext={() => changePeriod(1)} onToday={goToday} onMembersChange={setMemberIds} onCalendarsChange={setCalendarIds} onSearchChange={setSearch} onSaveDefault={saveDefault} />
      <CalendarStatus eventsError={events.error} calendarsError={calendars.error} familyError={family.error} preferencesError={preferences.error} saveError={updatePreferences.error} />
      <CalendarSurface view={view} cursor={cursor} days={days} monthStart={monthStart} events={filteredEvents} calendars={calendars.data ?? []} selectedDay={selectedDay} canManage={canManage} canAdministerCalendars={canAdministerCalendars} loading={events.isLoading} calendarIds={calendarIds} defaultSaved={defaultSaved} savingDefault={updatePreferences.isPending} onCalendarsChange={setCalendarIds} onSaveDefault={saveDefault} onSelectDay={selectDay} onCreate={openCreate} onOpen={openEvent} onMonthChange={changeMiniMonth} />
      {!events.isLoading && filteredEvents.length === 0 && (
        <EmptyStateCard
          icon={<EventAvailableRounded color="primary" sx={{ fontSize: 52 }} />}
          title={searchActive ? 'Keine passenden Termine' : filtersActive ? 'Keine Termine für diese Auswahl' : `Dieser ${periodNoun} ist noch frei`}
          description={searchActive ? 'Versuche einen anderen Suchbegriff oder setze die Filter zurück.' : filtersActive ? 'Passt die Personen- oder Kalenderfilter an.' : canManage ? 'Tragt euren ersten gemeinsamen oder persönlichen Termin ein.' : `Für diesen ${periodNoun} sind keine Termine eingetragen.`}
        />
      )}
      <CalendarOverlays createDate={createDate} selectedEvent={selectedEvent} prefillEvent={prefillEvent} previewEvent={previewEvent} canManage={canManage} calendars={calendars.data ?? []} members={activeFamily} currentUserId={session.data?.user?.id ?? null} deleteMessage={deferredDelete.message} deleteSeconds={deferredDelete.seconds} deleteError={deferredDelete.errorMessage} onDeletePending={event => deferredDelete.schedule(event.seriesId ?? event.id, event.title)} onUndoDelete={deferredDelete.undo} onClose={closeDialog} onEditPreview={editPreview} onDuplicatePreview={duplicatePreview} onDeletePreview={() => { if (previewEvent) deferredDelete.schedule(previewEvent.seriesId ?? previewEvent.id, previewEvent.title); closeDialog(); }} />
    </Stack>
  );
}
