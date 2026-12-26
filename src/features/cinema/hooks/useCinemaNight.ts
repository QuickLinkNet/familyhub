import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { closeNight, getNight, startNight, voteNight } from '../api/cinemaApi';
import type { CinemaNight } from '../types/cinema';
import { cinemaKey } from './useCinema';

const nightKey = [...cinemaKey, 'night'] as const;

/** Die laufende Runde. Fragt alle zwei Sekunden nach, aber nur, solange der Kinoabend offen ist. */
export const useCinemaNight = () => useQuery({
  queryKey: nightKey,
  queryFn: ({ signal }) => getNight(signal),
  refetchInterval: query => (query.state.data && !query.state.data.matchId ? 2_000 : 5_000),
  staleTime: 0,
});

export function useNightActions() {
  const client = useQueryClient();
  const show = (night: CinemaNight | null) => client.setQueryData(nightKey, night);
  const start = useMutation({ mutationFn: startNight, onSuccess: show });
  const close = useMutation({ mutationFn: closeNight, onSuccess: () => show(null) });
  const vote = useMutation({
    mutationFn: voteNight,
    // Nacheinander, damit schnelles Wischen in der richtigen Reihenfolge ankommt.
    scope: { id: 'cinema-votes' },
    onMutate: async ({ titleId, wants }) => {
      await client.cancelQueries({ queryKey: nightKey });
      client.setQueryData<CinemaNight | null>(nightKey, night => night && { ...night, votes: [...night.votes.filter(known => known.titleId !== titleId), { titleId, wants }] });
    },
    onSuccess: night => { if (client.isMutating({ mutationKey: nightKey }) <= 1) show(night); },
    onError: () => void client.invalidateQueries({ queryKey: nightKey }),
    mutationKey: nightKey,
  });
  return { start, close, vote };
}
