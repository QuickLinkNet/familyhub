import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { GameName } from './gameKeeper';
import { catchUpGame, getMemberGames } from './gameProgressApi';

const memberGamesKey = (memberId: string) => ['member-games', memberId] as const;

/** Spielstände eines Kindes, für die Eltern. */
export const useMemberGames = (memberId: string) => useQuery({
  queryKey: memberGamesKey(memberId),
  queryFn: ({ signal }) => getMemberGames(memberId, signal),
  staleTime: 0
});

export function useCatchUpGame(memberId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ game, upTo }: { game: GameName; upTo: number }) => catchUpGame(memberId, game, upTo),
    onSuccess: games => client.setQueryData(memberGamesKey(memberId), games)
  });
}
