import { useState } from 'react';
import { useDeferredAction } from '../../../components/molecules/useDeferredAction';
import { errorMessage } from '../../../utils/errorMessage';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { useCompleteRoutineStep, useRoutines } from '../../routines/hooks/useRoutines';
import { isDueBy, localDate, wasCompletedOn } from '../utils/taskDates';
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
  source: { taskId: string } | { runId: string; stepId: string };
}

/** Alles, was heute abgehakt werden kann: fällige Aufgaben und die Routine der Tageszeit. */
export function useDayBoard() {
  const { user, isAdult } = useCurrentUser();
  const tasks = useTasks();
  const routines = useRoutines();
  const completeTask = useCompleteTask();
  const completeStep = useCompleteRoutineStep();
  const [checked, setChecked] = useState<ReadonlySet<string>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const today = localDate();
  const mark = (id: string, done: boolean) => setChecked(current => {
    const next = new Set(current);
    if (done) next.add(id); else next.delete(id);
    return next;
  });
  const deferred = useDeferredAction<DayEntry>({
    delayMs: 4000,
    commit: async entry => {
      if ('taskId' in entry.source) await completeTask.mutateAsync(entry.source.taskId);
      else await completeStep.mutateAsync(entry.source);
    },
    restore: entry => mark(entry.id, false),
    onError: cause => setError(errorMessage(cause, 'Das konnte nicht gespeichert werden.')),
  });
  const complete = (entry: DayEntry) => {
    setError(null);
    mark(entry.id, true);
    deferred.request(entry);
  };

  const mayComplete = (memberId?: string) => isAdult || (memberId !== undefined && memberId === user?.id);
  const taskEntries: DayEntry[] = (tasks.data ?? [])
    .filter(task => !task.routinePeriod && (task.status === 'COMPLETED' ? wasCompletedOn(task, today) : isDueBy(task, today)))
    .map(task => ({
      id: task.id,
      title: task.title,
      member: task.assignedMember && { id: task.assignedMember.id, name: task.assignedMember.name ?? 'Familie', color: task.assignedMember.color },
      done: task.status === 'COMPLETED' || checked.has(task.id),
      waiting: task.status === 'PENDING_VERIFICATION',
      overdue: task.status === 'OPEN' && task.dueDate !== null && task.dueDate < today,
      points: task.rewardPoints,
      allowed: mayComplete(task.assignedMember?.id),
      source: { taskId: task.id },
    }));
  const period = currentPeriod();
  const stepEntries: DayEntry[] = (routines.data?.runs ?? []).filter(run => run.routinePeriod === period).flatMap(run => run.steps.map(step => ({
    id: step.id,
    title: step.title,
    member: run.assignedMember,
    done: step.status === 'COMPLETED' || checked.has(step.id),
    waiting: false,
    overdue: false,
    points: 0,
    allowed: mayComplete(run.assignedMember.id),
    source: { runId: run.id, stepId: step.id },
  })));
  const rank = (entry: DayEntry) => (entry.done ? 3 : entry.waiting ? 2 : entry.overdue ? 0 : 1);
  const entries = [...taskEntries, ...stepEntries].sort((a, b) => rank(a) - rank(b));

  return {
    entries,
    complete,
    deferred,
    error,
    message: deferred.pending ? `„${deferred.pending.title}“ erledigt${deferred.pending.points ? ` · +${deferred.pending.points} ★ für ${deferred.pending.member?.name ?? 'euch'}` : ''}` : null,
    isLoading: tasks.isLoading || routines.isLoading,
    isError: tasks.isError || routines.isError,
  };
}

export const progressOf = (entries: DayEntry[], memberId: string) => {
  const own = entries.filter(entry => entry.member?.id === memberId);
  return { completed: own.filter(entry => entry.done).length, total: own.length };
};
