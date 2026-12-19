import { useUndoable } from '../../../components/molecules/useUndoable';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { useCompleteRoutineStep, useRoutines } from '../../routines/hooks/useRoutines';
import { isDueBy, localDate, wasCompletedOn } from '../utils/taskDates';
import type { RoutinePeriod } from '../types/task';
import { currentPeriod } from '../utils/taskPresentation';
import { useCompleteTask, useTasks } from './useTasks';

export interface DayEntry {
  id: string;
  title: string;
  member: { id: string; name: string; color: string | null } | null;
  done: boolean;
  waiting: boolean;
  overdue: boolean;
  points: number;
  /** Kinder haken nur Eigenes ab, Erwachsene alles. */
  allowed: boolean;
  /** Nur bei Routinenschritten: zu welcher Routine der Schritt gehört. */
  routine?: { id: string; title: string; period: RoutinePeriod };
  source: { taskId: string } | { runId: string; stepId: string };
}

interface DayBoardOptions {
  /** Alle Routinen des Tages statt nur der aktuellen Tageszeit. */
  allPeriods?: boolean;
  delayMs?: number;
}

/** Alles, was heute abgehakt werden kann: fällige Aufgaben und die Routine der Tageszeit. */
export function useDayBoard({ allPeriods = false, delayMs = 4000 }: DayBoardOptions = {}) {
  const { user, isAdult } = useCurrentUser();
  const tasks = useTasks();
  const routines = useRoutines();
  const completeTask = useCompleteTask();
  const completeStep = useCompleteRoutineStep();
  const today = localDate();
  const deferred = useUndoable<DayEntry>({
    delayMs,
    failure: 'Das konnte nicht gespeichert werden.',
    commit: entry => ('taskId' in entry.source ? completeTask.mutateAsync(entry.source.taskId) : completeStep.mutateAsync(entry.source)),
  });

  const mayComplete = (memberId?: string) => isAdult || (memberId !== undefined && memberId === user?.id);
  const taskEntries: DayEntry[] = (tasks.data ?? [])
    .filter(task => !task.routinePeriod && (task.status === 'COMPLETED' ? wasCompletedOn(task, today) : isDueBy(task, today)))
    .map(task => ({
      id: task.id,
      title: task.title,
      member: task.assignedMember && { id: task.assignedMember.id, name: task.assignedMember.name ?? 'Familie', color: task.assignedMember.color },
      done: task.status === 'COMPLETED' || deferred.marked.has(task.id),
      waiting: task.status === 'PENDING_VERIFICATION',
      overdue: task.status === 'OPEN' && task.dueDate !== null && task.dueDate < today,
      points: task.rewardPoints,
      allowed: mayComplete(task.assignedMember?.id),
      source: { taskId: task.id },
    }));
  const period = currentPeriod();
  const stepEntries: DayEntry[] = (routines.data?.runs ?? []).filter(run => allPeriods || run.routinePeriod === period).flatMap(run => run.steps.map(step => ({
    id: step.id,
    title: step.title,
    member: run.assignedMember,
    done: step.status === 'COMPLETED' || deferred.marked.has(step.id),
    waiting: false,
    overdue: false,
    points: 0,
    allowed: mayComplete(run.assignedMember.id),
    routine: { id: run.id, title: run.title, period: run.routinePeriod },
    source: { runId: run.id, stepId: step.id },
  })));
  const rank = (entry: DayEntry) => (entry.done ? 3 : entry.waiting ? 2 : entry.overdue ? 0 : 1);
  const entries = [...taskEntries, ...stepEntries].sort((a, b) => rank(a) - rank(b));

  return {
    entries,
    complete: deferred.request,
    deferred,
    message: deferred.pending ? `„${deferred.pending.title}“ erledigt${deferred.pending.points ? ` · +${deferred.pending.points} ★ für ${deferred.pending.member?.name ?? 'euch'}` : ''}` : null,
    isLoading: tasks.isLoading || routines.isLoading,
    isError: tasks.isError || routines.isError,
  };
}

export const progressOf = (entries: DayEntry[], memberId: string) => {
  const own = entries.filter(entry => entry.member?.id === memberId);
  return { completed: own.filter(entry => entry.done).length, total: own.length };
};
