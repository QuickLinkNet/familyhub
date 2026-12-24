import { useRewards } from '../../rewards/hooks/useRewards';
import type { Reward } from '../../rewards/types/reward';
import { nextWish, reservedPoints } from '../../rewards/utils/wishes';

export interface KidGoal {
  points: number;
  /** Nächster Wunsch im Regal. Sind alle bezahlbar, der größte. `null` ohne Wunschregal. */
  wish: Reward | null;
  reached: boolean;
}

/** Sterne und Ziel je Kind für die Schilder über der Tafel. Offene Anfragen sind schon vorgemerkt. */
export function useBoardGoals(unsavedFor: (kidId: string) => number) {
  const query = useRewards();
  const rewards = query.data?.rewards ?? [];
  const pointsOf = (kidId: string) =>
    (query.data?.balances.find(balance => balance.member.id === kidId)?.points ?? 0) + unsavedFor(kidId) - reservedPoints(query.data?.requests ?? [], kidId);
  return {
    goalOf: (kidId: string): KidGoal => {
      const points = pointsOf(kidId);
      const next = nextWish(rewards, points);
      const largest = [...rewards].sort((a, b) => b.costPoints - a.costPoints)[0] ?? null;
      // Wird nach einer Anfrage ein Magnet abgenommen, wäre der Stand kurz unter null. Kinder sehen nie Minus-Sterne.
      return { points: Math.max(0, points), wish: next ?? largest, reached: !next && largest !== null };
    },
    /** Der Wunsch, den genau diese Sterne erreichbar machen. */
    reachedWith: (kidId: string, stars: number): Reward | null => {
      if (!query.data) return null;
      const before = pointsOf(kidId);
      const wish = nextWish(rewards, before);
      return wish && before + stars >= wish.costPoints ? wish : null;
    },
  };
}
