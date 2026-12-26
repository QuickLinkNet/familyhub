import { useCalendarEvents } from '../features/calendar/hooks/useCalendar';
import { useHouseholdBoard } from '../features/household/hooks/useHousehold';
import { useReminders } from '../features/reminders/hooks/useReminders';
import { useSchoolBoard } from '../features/school/hooks/useSchool';
import { useShoppingLists } from '../features/shopping/hooks/useShopping';
import { useTasks } from '../features/tasks/hooks/useTasks';
import { isDueBy } from '../features/tasks/utils/taskDates';
import { addDays, localDate } from '../utils/dates';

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
  const household = useHouseholdBoard();
  const reminders = useReminders();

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
  const dueChores = (household.data?.chores ?? []).filter(chore => chore.isActive && chore.nextDueDate <= todayKey && chore.assignedMember.id === memberId).length;

  return {
    '/calendar': events.data?.length ?? 0,
    '/tasks': openTasks,
    '/shopping': openShopping,
    '/school': urgentSchool,
    '/household': dueChores,
    '/meals': (reminders.data?.items ?? []).filter(item => item.type === 'MEAL_POLL').length,
    '/cinema': (reminders.data?.items ?? []).filter(item => item.type === 'CINEMA').length,
  };
}
