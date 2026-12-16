import { localDate, shortDay } from '../../../utils/dates';
import type { FamilyGoal } from '../types/familyGoal';

export const stepsLabel = (count: number) => `${count} ${count === 1 ? 'Schritt' : 'Schritte'}`;

/** „bis 24. Dez“, „Wunschtermin war am 5. Dez“ oder der Text für Ziele ohne Termin. */
export function dueLabel(goal: FamilyGoal, none: string, prefix = 'bis') {
  if (!goal.dueDate) return none;
  return goal.dueDate < localDate() ? `Wunschtermin war am ${shortDay(goal.dueDate)}` : `${prefix} ${shortDay(goal.dueDate)}`;
}
