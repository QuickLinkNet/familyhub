import { useState } from 'react';
import { useUndoable } from '../../../components/molecules/useUndoable';
import { maxStepsAtOnce } from '../constants/goalOptions';
import type { FamilyGoal } from '../types/familyGoal';
import { useContributeFamilyGoal, useDeleteFamilyGoal } from './useFamilyGoals';

interface PendingSteps {
  id: string;
  title: string;
  amount: number;
  /** Stand nach diesen Schritten. */
  reached: number;
  target: number;
}

/** Schritte und Löschen warten fünf Sekunden. Mehrmals tippen wird zu einem Beitrag. */
export function useGoalActions() {
  const contribute = useContributeFamilyGoal();
  const remove = useDeleteFamilyGoal();
  const [celebrated, setCelebrated] = useState<FamilyGoal | null>(null);

  const steps = useUndoable<PendingSteps>({
    commit: async ({ id, amount }) => {
      const board = await contribute.mutateAsync({ id, amount });
      const reached = board.completedGoals.find(goal => goal.id === id);
      if (reached) setCelebrated(reached);
    },
    failure: 'Der Schritt konnte nicht eingetragen werden.',
  });
  const removing = useUndoable<FamilyGoal>({ commit: goal => remove.mutateAsync(goal.id), failure: 'Das Ziel konnte nicht gelöscht werden.' });

  /** `goal` trägt schon den vorläufigen Stand aus der Ansicht. */
  const step = (goal: FamilyGoal) => {
    if (goal.currentValue >= goal.targetValue) return;
    removing.flush();
    const waiting = steps.pending?.id === goal.id && steps.pending.amount < maxStepsAtOnce ? steps.pending.amount : 0;
    if (waiting) steps.dismiss();
    steps.request({ id: goal.id, title: goal.title, amount: waiting + 1, reached: goal.currentValue + 1, target: goal.targetValue });
  };

  return {
    steps,
    removing,
    step,
    remove: (goal: FamilyGoal) => { steps.flush(); removing.request(goal); },
    celebrated,
    endCelebration: () => setCelebrated(null),
  };
}

export type GoalActions = ReturnType<typeof useGoalActions>;
