import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import type { EarnedGame } from './earnedGames';
import { getMemberUnlocks, getOpenGames, setMemberUnlock } from './gameAccessApi';

const openKey = (memberId?: string) => ['open-games', memberId] as const;
const unlocksKey = (memberId: string) => ['game-unlocks', memberId] as const;

/** Welche Spiele zum Verdienen die angemeldete Person spielen darf. Frisch freigeschaltet heißt sofort spielen. */
export function useOpenGames(enabled = true) {
  const memberId = useCurrentUser().user?.id;
  return useQuery({ queryKey: openKey(memberId), queryFn: ({ signal }) => getOpenGames(signal), enabled: enabled && memberId !== undefined, staleTime: 0 });
}

/** Freigeschaltete Spiele eines Kindes, für die Eltern. */
export const useMemberUnlocks = (memberId: string) => useQuery({
  queryKey: unlocksKey(memberId),
  queryFn: ({ signal }) => getMemberUnlocks(memberId, signal),
  staleTime: 0
});

export function useSetMemberUnlock(memberId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ game, unlocked }: { game: EarnedGame; unlocked: boolean }) => setMemberUnlock(memberId, game, unlocked),
    onSuccess: games => client.setQueryData(unlocksKey(memberId), games)
  });
}
