import { useUndoable } from '../../../components/molecules/useUndoable';
import type { HouseholdChore } from '../types/household';
import { useCompleteHouseholdChore, useDeleteHouseholdChore } from './useHousehold';

/** Abhaken und Löschen mit fünf Sekunden Bedenkzeit. */
export function useHouseholdActions() {
  const complete = useCompleteHouseholdChore();
  const remove = useDeleteHouseholdChore();
  return {
    completing: useUndoable<HouseholdChore>({ commit: chore => complete.mutateAsync(chore.id), failure: 'Die Aufgabe konnte nicht abgehakt werden.' }),
    deleting: useUndoable<HouseholdChore>({ commit: chore => remove.mutateAsync(chore.id), failure: 'Die Aufgabe konnte nicht gelöscht werden.' }),
  };
}

export type HouseholdActions = ReturnType<typeof useHouseholdActions>;
