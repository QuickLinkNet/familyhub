import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { contributeToFamilyGoal, createFamilyGoal, deleteFamilyGoal, getFamilyGoals, updateFamilyGoal } from '../api/familyGoalApi';
import type { FamilyGoalInput } from '../types/familyGoal';

export const familyGoalsKey = ['family-goals'] as const;
export const useFamilyGoals = () => useQuery({ queryKey: familyGoalsKey, queryFn: ({ signal }) => getFamilyGoals(signal) });

function useGoalMutation<T>(mutationFn: (input: T) => Promise<unknown>) {
  const client = useQueryClient();
  return useMutation({ mutationFn, onSuccess: () => client.invalidateQueries({ queryKey: familyGoalsKey }) });
}

export const useCreateFamilyGoal = () => useGoalMutation((input: FamilyGoalInput) => createFamilyGoal(input));
export const useUpdateFamilyGoal = () => useGoalMutation(({ id, input }: { id: string; input: FamilyGoalInput }) => updateFamilyGoal(id, input));
/** Die Antwort ist der neue Stand, damit die Figur ohne Sprung stehen bleibt. */
export const useContributeFamilyGoal = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, amount }: { id: string; amount: number }) => contributeToFamilyGoal(id, amount),
    onSuccess: board => client.setQueryData(familyGoalsKey, board),
  });
};
export const useDeleteFamilyGoal = () => useGoalMutation((id: string) => deleteFamilyGoal(id));
