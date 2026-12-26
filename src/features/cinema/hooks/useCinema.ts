import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { remindersKey } from '../../reminders/hooks/useReminders';
import * as api from '../api/cinemaApi';
import type { CinemaOverview, CinemaTitleDetail, ProgressStep, TitleStatus } from '../types/cinema';

export const cinemaKey = ['cinema'] as const;
const overviewKey = [...cinemaKey, 'overview'] as const;
const titleKey = (id: string) => [...cinemaKey, 'title', id] as const;

export const useCinema = (enabled: boolean) => useQuery({ queryKey: overviewKey, queryFn: ({ signal }) => api.getCinema(signal), refetchInterval: 60_000, enabled });
export const useTitle = (id: string) => useQuery({ queryKey: titleKey(id), queryFn: ({ signal }) => api.getTitle(id, signal), refetchInterval: 60_000 });
export const useProviders = (enabled: boolean) => useQuery({ queryKey: [...cinemaKey, 'providers'], queryFn: ({ signal }) => api.getProviders(signal), staleTime: Infinity, enabled });

/** Holt im Hintergrund frische Angaben für ein paar alte Einträge, einmal je Besuch. */
export function useQuietRefresh(connected: boolean) {
  const client = useQueryClient();
  useEffect(() => {
    if (!connected) return;
    // Klappt es nicht, bleiben die bisherigen Angaben stehen.
    void api.refreshCinema().then(({ updated }) => { if (updated > 0) void client.invalidateQueries({ queryKey: cinemaKey }); }).catch(() => undefined);
  }, [client, connected]);
}

/** Alle Änderungen an Titeln antworten mit dem neuen Titel. Er landet sofort auf der Detailseite und in der Liste. */
function useTitleMutation<T>(mutationFn: (input: T) => Promise<CinemaTitleDetail>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: title => {
      client.setQueryData(titleKey(title.id), title);
      client.setQueryData<CinemaOverview>(overviewKey, overview => overview && {
        ...overview,
        titles: overview.titles.some(known => known.id === title.id) ? overview.titles.map(known => (known.id === title.id ? title : known)) : [...overview.titles, title],
      });
      void client.invalidateQueries({ queryKey: remindersKey });
    },
  });
}
export const useAddTitle = () => useTitleMutation(api.addTitle);
export const useSetWish = () => useTitleMutation((input: { id: string; urgency: number }) => api.setWish(input.id, input.urgency));
export const useSetStatus = () => useTitleMutation((input: { id: string; status: TitleStatus }) => api.setStatus(input.id, input.status));
export const useRateTitle = () => useTitleMutation((input: { id: string; score: number; sentence: string }) => api.rateTitle(input.id, input));
export const useUncoverTitle = () => useTitleMutation(api.uncoverTitle);
export const useSetProgress = () => useTitleMutation((input: { id: string; step: ProgressStep }) => api.setProgress(input.id, input.step));
export const useAddComment = () => useTitleMutation((input: { id: string; text: string }) => api.addComment(input.id, input.text));

/** Einstellungen und alles, was mehr als einen Titel betrifft: danach neu laden. */
function useCinemaMutation<T>(mutationFn: (input: T) => Promise<unknown>) {
  const client = useQueryClient();
  return useMutation({ mutationFn, onSuccess: () => client.invalidateQueries({ queryKey: cinemaKey }) });
}
export const useSaveOrder = () => useCinemaMutation(api.saveOrder);
export const useRemoveTitle = () => useCinemaMutation(api.removeTitle);
export const useRemoveComment = () => useCinemaMutation(api.removeComment);
export const useConnectSource = () => useCinemaMutation(api.connectSource);
export const useDisconnectSource = () => useCinemaMutation((_: void) => api.disconnectSource());
export const useChooseMembers = () => useCinemaMutation(api.chooseMembers);
export const useSaveSubscriptions = () => useCinemaMutation(api.saveSubscriptions);
