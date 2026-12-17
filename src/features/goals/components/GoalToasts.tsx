import { DeferredToast } from '../../../components/molecules/DeferredToast';
import type { GoalActions } from '../hooks/useGoalActions';
import { stepsLabel } from '../utils/goalLabels';

export function GoalToasts({ actions: { steps, removing } }: { actions: GoalActions }) {
  const waiting = steps.pending;
  return (
    <>
      <DeferredToast deferred={steps} message={waiting && <>
        <strong>{waiting.amount === 1 ? `Schritt ${waiting.reached} geschafft` : `${stepsLabel(waiting.amount)} geschafft`}</strong>
        <small>{waiting.title}{waiting.target > waiting.reached && ` · noch ${waiting.target - waiting.reached}`}</small>
      </>} />
      <DeferredToast deferred={removing} message={removing.pending && `„${removing.pending.title}“ gelöscht`} />
    </>
  );
}
