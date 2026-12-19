import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { useDayBoard, type DayEntry } from '../../tasks/hooks/useDayBoard';
import type { RoutinePeriod } from '../../tasks/types/task';
import { routineRank } from '../utils/kidDay';

export interface RoutineGroup {
  id: string;
  title: string;
  period: RoutinePeriod;
  steps: DayEntry[];
}

/** Toast und Rückgängig laufen sechs Sekunden (Spec 22, §7). */
const undoMs = 6000;

/** Nur die eigenen Aufgaben und Routinen des angemeldeten Kindes, Abhaken wie überall über `useDayBoard`. */
export function useKidDay(now: Date) {
  const { user } = useCurrentUser();
  const board = useDayBoard({ allPeriods: true, delayMs: undoMs });
  const own = board.entries.filter(entry => entry.member?.id === user?.id);
  const tasks = own.filter(entry => !entry.routine);
  const groups = new Map<string, RoutineGroup>();
  own.forEach(entry => {
    if (!entry.routine) return;
    const group = groups.get(entry.routine.id) ?? { ...entry.routine, steps: [] };
    group.steps.push(entry);
    groups.set(entry.routine.id, group);
  });
  const routines = [...groups.values()].sort((a, b) => routineRank(a.period, now) - routineRank(b.period, now));
  const done = own.filter(entry => entry.done || entry.waiting).length;
  const pending = board.deferred.pending;
  /** Sterne, die schon abgehakt sind, aber noch nicht beim Server: das Glas zählt sofort hoch. */
  const unsaved = [...board.deferred.marked.values()].filter(entry => entry.member?.id === user?.id).reduce((sum, entry) => sum + entry.points, 0);

  return {
    user,
    tasks,
    routines,
    done,
    total: own.length,
    earned: tasks.filter(entry => entry.done).reduce((sum, entry) => sum + entry.points, 0),
    unsaved,
    /** Gerade abgehakt: bekommt den Konfetti-Kranz. */
    freshId: pending?.id ?? null,
    justEarned: pending?.points ?? 0,
    complete: (entry: DayEntry) => { if (entry.allowed && !entry.done && !entry.waiting) board.complete(entry); },
    deferred: board.deferred,
    toast: pending && { title: pending.points ? `Super! +${pending.points} ${pending.points === 1 ? 'Stern' : 'Sterne'}` : 'Super gemacht!', detail: `${pending.title} ist erledigt` },
    isLoading: board.isLoading,
    isError: board.isError,
  };
}

export type KidDay = ReturnType<typeof useKidDay>;
