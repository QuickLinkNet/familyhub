import { createContext, useContext } from 'react';
import type { useBrowserNotifications } from './useBrowserNotifications';

/** Gefüllt von `ReminderWatch`. */
export const ReminderWatchContext = createContext<ReturnType<typeof useBrowserNotifications> | null>(null);

export function useReminderWatch() {
  const watch = useContext(ReminderWatchContext);
  if (!watch) throw new Error('Die Glocke braucht ReminderWatch in der App-Hülle.');
  return watch;
}
