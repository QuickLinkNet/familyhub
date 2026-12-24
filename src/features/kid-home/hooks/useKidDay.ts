import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { useDayBoard, type DayEntry } from '../../tasks/hooks/useDayBoard';
import type { RoutinePeriod } from '../../tasks/types/task';
import type { KidTask } from '../types/kidTask';
import { routineRank } from '../utils/kidDay';
import { taskEmoji } from '../utils/taskEmoji';
import { useKidMagnets } from './useKidMagnets';

export interface RoutineGroup {
  id: string;
  title: string;
  period: RoutinePeriod;
  steps: DayEntry[];
}

/** Toast und Rückgängig laufen sechs Sekunden (Spec 22, §7). */
const undoMs = 6000;

/** Nur Eigenes des angemeldeten Kindes: Aufgaben, Routinen (abhaken wie überall über `useDayBoard`) und Karten der Tafel. */
export function useKidDay(now: Date) {
  const { user } = useCurrentUser();
  const board = useDayBoard({ allPeriods: true, delayMs: undoMs });
  const own = board.entries.filter(entry => entry.member?.id === user?.id);
  const { tasks: cards, magnets, ...tafel } = useKidMagnets(user);
  const complete = (entry: DayEntry) => {
    if (!entry.allowed || entry.done || entry.waiting) return;
    // Nur ein Hinweis auf einmal: Der Magnet davor wird sofort gespeichert.
    magnets.moves.flush();
    board.complete(entry);
  };
  const tasks: KidTask[] = [
    ...own.filter(entry => !entry.routine).map(entry => ({ ...entry, emoji: taskEmoji(entry.title), complete: () => complete(entry) })),
    ...cards.map(card => ({ ...card, complete: () => { if (!card.allowed || card.done) return; board.deferred.flush(); card.complete(); } })),
  ];
  const groups = new Map<string, RoutineGroup>();
  own.forEach(entry => {
    if (!entry.routine) return;
    const group = groups.get(entry.routine.id) ?? { ...entry.routine, steps: [] };
    group.steps.push(entry);
    groups.set(entry.routine.id, group);
  });
  const routines = [...groups.values()].sort((a, b) => routineRank(a.period, now) - routineRank(b.period, now));
  const all = [...own.filter(entry => entry.routine), ...tasks];
  const magnet = magnets.moves.pending;
  const pending = board.deferred.pending ?? (magnet && { id: magnet.id, title: magnet.card.title, points: magnet.card.stars });
  /** Sterne, die schon abgehakt sind, aber noch nicht beim Server: das Glas zählt sofort hoch. */
  const unsaved = [...board.deferred.marked.values()].filter(entry => entry.member?.id === user?.id).reduce((sum, entry) => sum + entry.points, tafel.unsaved);

  return {
    user,
    tasks,
    routines,
    done: all.filter(entry => entry.done || entry.waiting).length,
    total: all.length,
    earned: tasks.filter(entry => entry.done).reduce((sum, entry) => sum + entry.points, 0),
    unsaved,
    /** Gerade abgehakt: bekommt den Konfetti-Kranz. */
    freshId: pending?.id ?? null,
    justEarned: pending?.points ?? 0,
    complete,
    /** Rückgängig für das zuletzt Abgehakte. */
    deferred: { ...(magnet ? magnets.moves : board.deferred), error: board.deferred.error ?? magnets.moves.error },
    toast: pending && { title: pending.points ? `Super! +${pending.points} ${pending.points === 1 ? 'Stern' : 'Sterne'}` : 'Super gemacht!', detail: `${pending.title} ist erledigt` },
    isLoading: board.isLoading || tafel.isLoading,
    isError: board.isError,
  };
}

export type KidDay = ReturnType<typeof useKidDay>;
