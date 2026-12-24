import { keepPreviousData, notifyManager, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { rewardsQueryKey } from '../../rewards/hooks/useRewards';
import type { RewardDashboard } from '../../rewards/types/reward';
import { chooseMagnet, getBoard, pinCards, removeMark, setMark, takeDownCard, updateCard } from '../api/boardApi';
import type { BoardMark, BoardWeek, CardFace, CardMember } from '../types/board';
import { markId } from '../utils/boardCells';

export const boardKey = ['board'] as const;

interface BoardOptions {
  /** Ein Tag der gewünschten Woche, leer heißt diese Woche. */
  week?: string;
  /** Am Wandbildschirm lässt der Server vertrauliche Karten weg. */
  wall?: boolean;
  enabled?: boolean;
}

/** Die Tafel einer Woche. Frischt sich auf, damit Magnete vom Handy bald auch an der Wand hängen. */
export const useBoard = ({ week = '', wall = false, enabled = true }: BoardOptions = {}) => useQuery({
  queryKey: [...boardKey, wall ? 'wall' : 'home', week],
  queryFn: ({ signal }) => getBoard(week, wall, signal),
  refetchInterval: 45_000,
  // Beim Blättern bleibt die alte Woche stehen, bis die neue da ist.
  placeholderData: keepPreviousData,
  enabled,
});

export interface MagnetChange extends BoardMark { set: boolean }

/** Setzt oder nimmt einen Magneten. Tafel und Sternestand stimmen sofort, ohne auf das Neuladen zu warten. */
export function useChangeMagnet() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ set, ...mark }: MagnetChange) => (set ? setMark(mark) : removeMark(mark)),
    // Nacheinander: Setzen und gleich wieder Abnehmen kommen so in der richtigen Reihenfolge an.
    scope: { id: 'board-marks' },
    // Ein laufendes Neuladen brächte sonst den Stand von vor dem Tipp zurück.
    onMutate: () => client.cancelQueries({ queryKey: boardKey }),
    onSuccess: ({ points }, { set, cardId, memberId, date }) => {
      const mark = { cardId, memberId, date };
      // Gemeinsam melden, sonst hüpft die Zahl am Schild kurz zurück.
      notifyManager.batch(() => {
        client.setQueriesData<BoardWeek>({ queryKey: boardKey }, week => {
          if (!week || !week.cards.some(card => card.id === cardId)) return week;
          const others = week.marks.filter(entry => markId(entry) !== markId(mark));
          return { ...week, marks: set ? [...others, mark] : others };
        });
        client.setQueryData<RewardDashboard>(rewardsQueryKey, rewards => rewards && {
          ...rewards,
          balances: rewards.balances.map(balance => (balance.member.id === memberId ? { ...balance, points } : balance)),
        });
      });
      void client.invalidateQueries({ queryKey: rewardsQueryKey });
    },
  });
}

const boardMutation = <T,>(mutationFn: (input: T) => Promise<unknown>) => {
  const client = useQueryClient();
  return useMutation({ mutationFn, onSuccess: () => client.invalidateQueries({ queryKey: boardKey }) });
};
export const usePinCards = () => boardMutation(pinCards);
export const useUpdateCard = () => boardMutation((input: { id: string; card: CardFace & { members: CardMember[] } }) => updateCard(input.id, input.card));
export const useTakeDownCard = () => boardMutation(takeDownCard);
export const useChooseMagnet = () => boardMutation(chooseMagnet);
