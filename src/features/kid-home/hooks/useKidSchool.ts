import { useCallback } from 'react';
import { addDays, localDate } from '../../../utils/dates';
import { useDeferredSchoolToggle } from '../../school/hooks/useDeferredSchoolToggle';
import { useSchoolBoard, useToggleSchoolItem } from '../../school/hooks/useSchool';
import type { SchoolItem } from '../../school/types/school';
import { nextSchoolDay } from '../../school/utils/schoolDates';

/** Hausaufgaben der nächsten Woche und der nächste Schultag – nur für das angemeldete Kind. Keine Noten. */
export function useKidSchool(kidId: string | undefined, now: Date) {
  const today = localDate(now);
  const board = useSchoolBoard(today, localDate(addDays(now, 7)));
  const toggle = useToggleSchoolItem();
  const commit = useCallback((id: string) => toggle.mutateAsync(id), [toggle.mutateAsync]);
  const deferred = useDeferredSchoolToggle(commit);
  const lessons = (board.data?.lessons ?? []).filter(lesson => lesson.member.id === kidId);
  const lessonDays = [...new Set(lessons.map(lesson => lesson.weekday))];
  const next = nextSchoolDay(now, lessonDays);
  const withPending = (item: SchoolItem) => (deferred.pending.has(item.id) ? { ...item, completedAt: deferred.pending.get(item.id) ? now.toISOString() : null } : item);
  const items = (board.data?.items ?? [])
    .filter(item => item.member.id === kidId && item.dueDate >= today)
    .map(withPending)
    .filter(item => !item.completedAt || localDate(new Date(item.completedAt)) === today)
    .sort((a, b) => Number(Boolean(a.completedAt)) - Number(Boolean(b.completedAt)) || a.dueDate.localeCompare(b.dueDate));
  return {
    query: board,
    items,
    lessonDays,
    nextDay: next && {
      date: next.date,
      lessons: lessons.filter(lesson => lesson.weekday === next.weekday).sort((a, b) => a.startsAt.localeCompare(b.startsAt)),
    },
    toggle: (item: SchoolItem) => deferred.schedule(item.id, item.title, !item.completedAt),
    deferred,
  };
}
