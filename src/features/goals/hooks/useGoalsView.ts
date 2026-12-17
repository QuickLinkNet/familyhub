import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { useFamilyMembers } from '../../family/hooks/useFamilyMembers';
import type { FamilyGoal, GoalActivity } from '../types/familyGoal';
import type { GoalActions } from './useGoalActions';
import { useFamilyGoals } from './useFamilyGoals';

const week = 7 * 86_400_000;
const sum = (entries: GoalActivity[]) => entries.reduce((total, entry) => total + entry.amount, 0);

/** Alles, was die Ziele-Seite zeigt. Wartende Schritte zählen schon mit. */
export function useGoalsView({ steps, removing, celebrated }: GoalActions) {
  const query = useFamilyGoals();
  const family = useFamilyMembers();
  const { user, isAdult } = useCurrentUser();
  const activity = query.data?.activity ?? [];

  const active = (query.data?.activeGoals ?? [])
    .filter(goal => !removing.marked.has(goal.id))
    .map(goal => ({ ...goal, currentValue: Math.max(goal.currentValue, steps.marked.get(goal.id)?.reached ?? 0) }));
  const goals = celebrated ? [celebrated, ...active] : active;

  const recent = activity.filter(entry => Date.now() - new Date(entry.createdAt).getTime() < week);
  const members = (family.data ?? []).filter(member => member.isActive);
  const entriesOf = (goal: FamilyGoal) => activity.filter(entry => entry.goalId === goal.id);

  return {
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
    isAdult,
    main: goals[0] ?? null,
    others: goals.slice(1),
    activeCount: active.length,
    completed: (query.data?.completedGoals ?? []).filter(goal => goal.id !== celebrated?.id),
    activity,
    entriesOf,
    /** Wer bei diesem Ziel zuletzt dabei war, jede Person einmal. */
    peopleOf: (goal: FamilyGoal) => [...new Map(entriesOf(goal).map(entry => [entry.member.id, entry.member])).values()],
    /** Wer an der Spitze läuft, bei wartenden Schritten man selbst. */
    walkerOf: (goal: FamilyGoal) => (steps.marked.has(goal.id) && user ? user : entriesOf(goal)[0]?.member ?? null),
    weekTotal: `${sum(recent)}${recent.length >= 30 ? '+' : ''}`,
    weekByMember: members.map(member => ({ member, steps: sum(recent.filter(entry => entry.member.id === member.id)) })),
  };
}

export type GoalsView = ReturnType<typeof useGoalsView>;
