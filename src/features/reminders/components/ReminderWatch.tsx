import type { ReactNode } from 'react';
import { useBrowserNotifications } from '../hooks/useBrowserNotifications';
import { ReminderWatchContext } from '../hooks/useReminderWatch';
import { useReminders } from '../hooks/useReminders';

/** Meldet neue Erinnerungen auf jeder Seite, auch wo gerade keine Glocke zu sehen ist. */
export function ReminderWatch({ children }: { children: ReactNode }) {
  const watch = useBrowserNotifications(useReminders().data);
  return <ReminderWatchContext.Provider value={watch}>{children}</ReminderWatchContext.Provider>;
}
