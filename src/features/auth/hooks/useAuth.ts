import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createStartKey, getAuthProfiles, getAuthSession, login, logout, openWithStartKey } from '../api/authApi';
import type { AuthSession, LoginInput } from '../types/auth';

export const authSessionKey = ['auth-session'] as const;
export const authProfilesKey = ['auth-profiles'] as const;

const signedOutSession: AuthSession = {
  authenticated: false,
  user: null,
  csrfToken: null
};

export const useAuthProfiles = () => useQuery({
  queryKey: authProfilesKey,
  queryFn: ({ signal }) => getAuthProfiles(signal),
  staleTime: 60_000
});

export const useAuthSession = () => useQuery({
  queryKey: authSessionKey,
  queryFn: ({ signal }) => getAuthSession(signal),
  staleTime: 30_000,
  retry: false
});

/** Übernimmt eine frische Sitzung, egal ob mit Passwort, PIN oder Finger geöffnet. */
export const useSignedIn = () => {
  const client = useQueryClient();
  return (session: AuthSession) => {
    client.setQueryData(authSessionKey, session);
    void client.invalidateQueries({ queryKey: ['family-members'] });
    void client.invalidateQueries({ queryKey: ['tasks'] });
    void client.invalidateQueries({ queryKey: ['calendars'] });
    void client.invalidateQueries({ queryKey: ['calendar-events'] });
    void client.invalidateQueries({ queryKey: ['rewards'] });
    void client.invalidateQueries({ queryKey: ['shopping-lists'] });
    client.removeQueries({ queryKey: ['family-lists'] });
    void client.invalidateQueries({ queryKey: ['meal-planner'] });
    client.removeQueries({ queryKey: ['meal-poll'] });
    client.removeQueries({ queryKey: ['scanner'] });
    void client.invalidateQueries({ queryKey: ['household-board'] });
    void client.invalidateQueries({ queryKey: ['wall-presentation'] });
    void client.invalidateQueries({ queryKey: ['wall-presentation-settings'] });
    void client.invalidateQueries({ queryKey: ['family-goals'] });
    void client.invalidateQueries({ queryKey: ['reminders'] });
    client.removeQueries({ queryKey: ['profile-preferences'] });
    client.removeQueries({ queryKey: ['safari-progress'] });
    void client.invalidateQueries({ queryKey: ['admin-backups'] });
  };
};

export const useLogin = () => {
  const signedIn = useSignedIn();
  return useMutation({ mutationFn: (input: LoginInput) => login(input), onSuccess: signedIn });
};

/** Das Symbol auf dem Startbildschirm eines Kindes: anlegen und damit öffnen. */
export const useCreateStartKey = () => useMutation({ mutationFn: createStartKey });

export const useOpenWithStartKey = () => {
  const signedIn = useSignedIn();
  return useMutation({ mutationFn: openWithStartKey, onSuccess: signedIn });
};

export const useLogout = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      client.setQueryData(authSessionKey, signedOutSession);
      client.removeQueries({ queryKey: ['passkeys'] });
      client.removeQueries({ queryKey: ['family-members'] });
      client.removeQueries({ queryKey: ['tasks'] });
      client.removeQueries({ queryKey: ['calendars'] });
      client.removeQueries({ queryKey: ['calendar-events'] });
      client.removeQueries({ queryKey: ['rewards'] });
      client.removeQueries({ queryKey: ['shopping-lists'] });
      client.removeQueries({ queryKey: ['family-lists'] });
      client.removeQueries({ queryKey: ['meal-planner'] });
      client.removeQueries({ queryKey: ['meal-poll'] });
      client.removeQueries({ queryKey: ['scanner'] });
      client.removeQueries({ queryKey: ['household-board'] });
      client.removeQueries({ queryKey: ['wall-presentation'] });
      client.removeQueries({ queryKey: ['wall-presentation-settings'] });
      client.removeQueries({ queryKey: ['family-goals'] });
      client.removeQueries({ queryKey: ['reminders'] });
      client.removeQueries({ queryKey: ['profile-preferences'] });
      client.removeQueries({ queryKey: ['safari-progress'] });
      client.removeQueries({ queryKey: ['member-games'] });
      client.removeQueries({ queryKey: ['admin-backups'] });
    }
  });
};
