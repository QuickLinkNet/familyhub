import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createFamilyMember, deleteFamilyMember, getFamilyMembers, updateFamilyMember } from '../api/familyApi';
import type { UpdateFamilyMemberInput } from '../types/familyMember';

const queryKey = ['family-members'] as const;

export const useFamilyMembers = () => useQuery({
  queryKey,
  queryFn: ({ signal }) => getFamilyMembers(signal)
});

/** Name und Farbe stehen auch in der Anmeldung, in der Seitenleiste und im Kalender. */
function useRefreshFamily() {
  const queryClient = useQueryClient();
  return async () => {
    for (const key of ['auth-profiles', 'auth-session', 'calendar-events']) void queryClient.invalidateQueries({ queryKey: [key] });
    await queryClient.invalidateQueries({ queryKey });
  };
}

export function useCreateFamilyMember() {
  const onSuccess = useRefreshFamily();
  return useMutation({ mutationFn: createFamilyMember, onSuccess });
}

export function useUpdateFamilyMember() {
  const onSuccess = useRefreshFamily();
  return useMutation({ mutationFn: ({ id, input }: { id: string; input: UpdateFamilyMemberInput }) => updateFamilyMember(id, input), onSuccess });
}

export function useDeleteFamilyMember() {
  const onSuccess = useRefreshFamily();
  return useMutation({ mutationFn: deleteFamilyMember, onSuccess });
}
