import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { chooseWinner, closePoll, countPoll, getPoll, startPoll, votePoll } from '../api/pollApi';
import type { MealPoll } from '../types/poll';

export const pollKey = ['meal-poll'] as const;

/** Die laufende Abstimmung. Am Tisch fragt sie alle zwei Sekunden nach, auf anderen Seiten nur ab und zu. */
export const useMealPoll = (atTable = false) => useQuery({
  queryKey: pollKey,
  queryFn: ({ signal }) => getPoll(signal),
  refetchInterval: query => (!atTable ? 60_000 : query.state.data && !query.state.data.winnerId ? 2_000 : 5_000),
  staleTime: atTable ? 0 : 15_000,
});

export function useMealPollActions() {
  const client = useQueryClient();
  const show = (poll: MealPoll | null) => {
    client.setQueryData(pollKey, poll);
    if (poll?.winnerId) for (const key of ['meal-planner', 'shopping-lists', 'reminders']) void client.invalidateQueries({ queryKey: [key] });
  };
  const start = useMutation({ mutationFn: startPoll, onSuccess: show });
  const count = useMutation({ mutationFn: countPoll, onSuccess: show });
  const choose = useMutation({ mutationFn: chooseWinner, onSuccess: show });
  const close = useMutation({ mutationFn: closePoll, onSuccess: () => show(null) });
  const vote = useMutation({
    mutationFn: votePoll,
    mutationKey: pollKey,
    // Nacheinander, damit schnelles Wischen in der richtigen Reihenfolge ankommt.
    scope: { id: 'meal-votes' },
    onMutate: async ({ recipeId, wants }) => {
      await client.cancelQueries({ queryKey: pollKey });
      client.setQueryData<MealPoll | null>(pollKey, poll => poll && { ...poll, votes: [...poll.votes.filter(known => known.recipeId !== recipeId), { recipeId, wants }] });
    },
    onSuccess: poll => { if (client.isMutating({ mutationKey: pollKey }) <= 1) show(poll); },
    onError: () => void client.invalidateQueries({ queryKey: pollKey }),
  });
  return { start, vote, count, choose, close };
}
