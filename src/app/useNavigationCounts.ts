import { useCalendarEvents } from '../features/calendar/hooks/useCalendar';
import { useSchoolBoard } from '../features/school/hooks/useSchool';
import { useShoppingLists } from '../features/shopping/hooks/useShopping';
import { useTasks } from '../features/tasks/hooks/useTasks';
import { isDueBy, localDate } from '../features/tasks/utils/taskDates';

function addDays(date: Date, days: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

export function useNavigationCounts(memberId?: string | null): Record<string, number> {
  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const tomorrowStart = addDays(todayStart, 1);
  const todayKey = localDate(todayStart);
  const schoolUntil = localDate(addDays(todayStart, 3));
  const events = useCalendarEvents(todayStart.toISOString(), tomorrowStart.toISOString());
  const tasks = useTasks();
  const shopping = useShoppingLists();
  const school = useSchoolBoard(todayKey, schoolUntil);

  const openTasks = (tasks.data ?? []).filter(task =>
    task.status !== 'COMPLETED'
    && isDueBy(task, todayKey)
    && (!memberId || task.assignedMember?.id === memberId)
  ).length;
  const openShopping = (shopping.data ?? []).reduce(
    (total, list) => total + list.items.filter(item => !item.isChecked).length,
    0
  );
  const urgentSchool = (school.data?.items ?? []).filter(item =>
    !item.completedAt && item.dueDate >= todayKey && item.dueDate <= schoolUntil
  ).length;

  return {
    '/calendar': events.data?.length ?? 0,
    '/tasks': openTasks,
    '/shopping': openShopping,
    '/school': urgentSchool,
  };
}
