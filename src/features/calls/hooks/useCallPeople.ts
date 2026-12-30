import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { deleteCallPhoto, getCallPeople, getRecentCalls, renameForCalls, uploadCallPhoto } from '../api/callsApi';
import type { CallPerson } from '../types/call';

/** Kinder sehen andere Personen und Namen als Erwachsene, deshalb steht die Person im Schlüssel. */
function useCallsKey(part: 'people' | 'recent') {
  const { user } = useCurrentUser();
  return ['calls', user?.id, part] as const;
}

/** Alle, die man anrufen kann. */
export function useCallPeople() {
  return useQuery({ queryKey: useCallsKey('people'), queryFn: ({ signal }) => getCallPeople(signal), staleTime: 5 * 60_000 });
}

export function useRecentCalls() {
  return useQuery({ queryKey: useCallsKey('recent'), queryFn: ({ signal }) => getRecentCalls(signal), staleTime: 0, refetchOnMount: 'always' });
}

export interface CallProfileInput {
  person: CallPerson;
  callName: string;
  /** Neues Bild, `null` entfernt es, ohne Angabe bleibt es. */
  photo?: Blob | null;
}

export function useSaveCallProfile() {
  const client = useQueryClient();
  const queryKey = useCallsKey('people');
  return useMutation({
    mutationFn: async ({ person, callName, photo }: CallProfileInput) => {
      if (photo) await uploadCallPhoto(person.id, photo);
      if (photo === null) await deleteCallPhoto(person.id);
      return renameForCalls(person.id, callName);
    },
    onSuccess: people => client.setQueryData(queryKey, people),
  });
}
