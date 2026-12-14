import type { RoutinePeriod, Task } from '../types/task';

export const periodLabels: Record<RoutinePeriod, { title: string; short: string; status: string }> = {
  MORNING: { title: 'Morgen', short: 'Morgen', status: 'ruhig starten' },
  AFTERNOON: { title: 'Nachmittag', short: 'Nachmittag', status: 'ankommen' },
  EVENING: { title: 'Abend', short: 'Abend', status: 'ab 18 Uhr' }
};

export function currentPeriod(date = new Date()): RoutinePeriod {
  const hour = date.getHours();
  if (hour < 12) return 'MORNING';
  if (hour < 18) return 'AFTERNOON';
  return 'EVENING';
}

export function taskIsOpen(task: Task) { return task.status !== 'COMPLETED'; }
export function taskIsDueToday(task: Task, date: string) { return task.dueDate === null || task.dueDate <= date; }
export function taskIsUpcoming(task: Task, date: string) { return task.dueDate !== null && task.dueDate > date; }

export function sortTasks(tasks: Task[], date: string) {
  return [...tasks].sort((a, b) => {
    const overdue = (task: Task) => task.dueDate !== null && task.dueDate < date && task.status === 'OPEN';
    const important = (task: Task) => task.priority === 'HIGH';
    if (overdue(a) !== overdue(b)) return overdue(a) ? -1 : 1;
    if (important(a) !== important(b)) return important(a) ? -1 : 1;
    return (a.dueDate ?? '9999-12-31').localeCompare(b.dueDate ?? '9999-12-31');
  });
}

export function repeatLabel(days: number[]) {
  if (days.length === 7) return 'Täglich';
  if (days.join(',') === '1,2,3,4,5') return 'Werktags';
  return days.map(day => ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'][day - 1]).join(' · ');
}

export function formatDueDate(date: string | null) {
  if (!date) return null;
  return new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'short' }).format(new Date(`${date}T12:00:00`));
}
