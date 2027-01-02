import { useQuery } from '@tanstack/react-query';
import { getReminders } from '../api/reminderApi';

export const remindersKey = ['reminders'] as const;

/** `wall`: für den Wandbildschirm, dort bleiben Überraschungen verdeckt. */
export const useReminders = ({ wall = false } = {}) => useQuery({
  queryKey: wall ? [...remindersKey, 'wall'] : remindersKey,
  queryFn: ({ signal }) => getReminders(wall, signal),
  staleTime: 45_000,
  refetchInterval: 60_000
});
