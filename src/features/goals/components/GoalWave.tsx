import type { FamilyGoal } from '../types/familyGoal';

const line = 'M6 30C50 4 90 4 130 24s90 18 164-10';

/** Fortschritt als Wellenlinie in der Zielfarbe. */
export function GoalWave({ goal }: { goal: FamilyGoal }) {
  const { currentValue: done, targetValue: target } = goal;
  return (
    <svg className="fh-goal-wave" viewBox="0 0 300 44" preserveAspectRatio="none" role="progressbar" aria-label={`${done} von ${target} Schritten geschafft`} aria-valuemin={0} aria-valuemax={target} aria-valuenow={done}>
      <path d={line} />
      {done > 0 && <path d={line} className="is-done" pathLength={100} strokeDasharray={`${(done / target) * 100} 200`} />}
    </svg>
  );
}
