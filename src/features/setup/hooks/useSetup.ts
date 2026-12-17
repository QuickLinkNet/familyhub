import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getSetupStatus, installHousehold } from '../api/setupApi';
import { ApiError } from '../../../services/apiClient';
import type { SetupInput, SetupStatus } from '../types/setup';

export const setupStatusKey = ['setup-status'] as const;

const setupNoticeKey = ['setup-notice'] as const;

/** Einmalige Meldung für die Login-Seite. */
export const useSetupNotice = () => useQueryClient().getQueryData<string>(setupNoticeKey) ?? null;

export const useSetupStatus = () => useQuery({
  queryKey: setupStatusKey,
  queryFn: ({ signal }) => getSetupStatus(signal),
  staleTime: 15_000
});

export const useInstallHousehold = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (input: SetupInput) => installHousehold(input),
    onSuccess: installation => {
      const current = client.getQueryData<SetupStatus>(setupStatusKey);
      client.setQueryData<SetupStatus>(setupStatusKey, {
        required: false,
        completed: true,
        version: current?.version ?? 'unknown',
        installation
      });
      void client.invalidateQueries({ queryKey: ['family-members'] });
    },
    // Jemand war schneller: weiter zum Login, dort steht warum.
    onError: cause => {
      if (!(cause instanceof ApiError) || cause.status !== 409) return;
      client.setQueryData(setupNoticeKey, 'FamilyHub ist schon eingerichtet.');
      client.setQueryData<SetupStatus>(setupStatusKey, current => current && { ...current, required: false, completed: true });
    },
  });
};
