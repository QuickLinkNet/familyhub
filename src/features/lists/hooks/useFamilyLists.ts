import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { clearCompletedFamilyListItems, createFamilyList, createFamilyListItem, deleteFamilyList, deleteFamilyListItem, getFamilyLists, toggleFamilyListItem, updateFamilyList, updateFamilyListItem } from '../api/familyListApi';
import { ApiError } from '../../../services/apiClient';
import type { FamilyListInput, FamilyListItemInput } from '../types/familyList';

export const familyListsQueryKey = ['family-lists'] as const;
export const useFamilyLists = () => useQuery({ queryKey: familyListsQueryKey, queryFn: ({ signal }) => getFamilyLists(signal) });

const listMutation = <T, Result>(mutationFn: (input: T) => Promise<Result>) => {
  const client = useQueryClient();
  return useMutation({ mutationFn, onSuccess: () => client.invalidateQueries({ queryKey: familyListsQueryKey }) });
};

export const useCreateFamilyList = () => listMutation((input: FamilyListInput) => createFamilyList(input));
export const useUpdateFamilyList = () => listMutation((input: { id: string; list: FamilyListInput }) => updateFamilyList(input.id, input.list));
export const useDeleteFamilyList = () => listMutation((id: string) => deleteFamilyList(id));
export const useCreateFamilyListItem = () => listMutation((input: { listId: string; item: FamilyListItemInput }) => createFamilyListItem(input.listId, input.item));
export const useUpdateFamilyListItem = () => listMutation((input: { id: string; item: FamilyListItemInput }) => updateFamilyListItem(input.id, input.item));
export const useToggleFamilyListItem = () => listMutation((id: string) => toggleFamilyListItem(id));
export const useDeleteFamilyListItem = () => listMutation((id: string) => deleteFamilyListItem(id));
export const useClearCompletedFamilyListItems = () => listMutation((id: string) => clearCompletedFamilyListItems(id));

/**
 * Alle erledigten Punkte wieder öffnen. Lädt zuerst den frischen Stand,
 * damit kein Punkt geschlossen wird, den jemand anderes schon geöffnet hat.
 */
export const useReopenFamilyList = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (listId: string) => {
      const completed = (await getFamilyLists()).find(list => list.id === listId)?.items.filter(item => item.isCompleted) ?? [];
      let failed = 0;
      for (const item of completed) {
        try { await toggleFamilyListItem(item.id); } catch { failed += 1; }
      }
      if (failed) throw new ApiError('REOPEN_INCOMPLETE', `${failed} ${failed === 1 ? 'Punkt konnte' : 'Punkte konnten'} nicht geöffnet werden.`, 409);
    },
    onSettled: () => client.invalidateQueries({ queryKey: familyListsQueryKey }),
  });
};
