import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '../../../services/apiClient';
import type { CalendarEvent } from '../types/calendar';
import { localDate } from '../utils/calendarDates';
import { useDeleteCalendarEvent } from './useCalendar';

interface PendingDelete { id: string; title: string; /** Nur dieser Tag der Serie fällt aus. */ skip?: { id: string; day: string }; expiresAt: number; }
const DELAY = 5000;

/** Keeps a calendar event visible in the undo window and flushes on navigation. */
export function useDeferredCalendarDelete() {
  const mutation = useDeleteCalendarEvent();
  const [pending, setPending] = useState<PendingDelete[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const pendingRef = useRef<PendingDelete[]>([]);
  const timers = useRef(new Map<string, number>());
  const deleteRef = useRef(mutation.mutateAsync);
  pendingRef.current = pending;

  useEffect(() => { deleteRef.current = mutation.mutateAsync; }, [mutation.mutateAsync]);

  const flush = useCallback((id?: string) => {
    const jobs = pendingRef.current.filter(item => id === undefined || item.id === id);
    jobs.forEach(item => {
      const timer = timers.current.get(item.id);
      if (timer !== undefined) window.clearTimeout(timer);
      timers.current.delete(item.id);
      void deleteRef.current(item.skip ?? { id: item.id }).catch(error => {
        setErrorMessage(error instanceof ApiError ? error.message : `„${item.title}“ konnte nicht gelöscht werden.`);
      });
    });
    if (jobs.length) setPending(current => current.filter(item => !jobs.some(job => job.id === item.id)));
  }, []);

  const schedule = useCallback((event: CalendarEvent, onlyThisDay = false) => {
    setErrorMessage(null);
    const series = event.seriesId ?? event.id;
    const skip = onlyThisDay ? { id: series, day: localDate(new Date(event.startsAt)) } : undefined;
    const id = skip ? event.id : series;
    const item = { id, title: event.title, skip, expiresAt: Date.now() + DELAY };
    const timer = window.setTimeout(() => flush(id), DELAY);
    timers.current.set(id, timer);
    setPending(current => [...current.filter(existing => existing.id !== id), item]);
  }, [flush]);

  const undo = useCallback(() => {
    const latest = pendingRef.current.at(-1);
    if (!latest) return;
    const timer = timers.current.get(latest.id);
    if (timer !== undefined) window.clearTimeout(timer);
    timers.current.delete(latest.id);
    setPending(current => current.filter(item => item.id !== latest.id));
  }, []);

  useEffect(() => {
    const onVisibility = () => { if (document.visibilityState === 'hidden') flush(); };
    const onPageHide = () => flush();
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onPageHide);
    return () => { document.removeEventListener('visibilitychange', onVisibility); window.removeEventListener('pagehide', onPageHide); flush(); };
  }, [flush]);

  useEffect(() => {
    if (!pending.length) return undefined;
    const timer = window.setInterval(() => setPending(current => [...current]), 250);
    return () => window.clearInterval(timer);
  }, [pending.length]);

  useEffect(() => {
    if (!errorMessage) return undefined;
    const timer = window.setTimeout(() => setErrorMessage(null), 6000);
    return () => window.clearTimeout(timer);
  }, [errorMessage]);

  const latest = pending.at(-1);
  const seconds = latest ? Math.max(0, Math.ceil((latest.expiresAt - Date.now()) / 1000)) : 0;
  return { schedule, undo, pendingIds: pending.map(item => item.id), message: latest ? `„${latest.title}“ ${latest.skip ? 'fällt an diesem Tag aus' : 'gelöscht'}` : null, seconds, errorMessage };
}
