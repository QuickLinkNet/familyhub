import { useUndoable } from '../../../components/molecules/useUndoable';
import type { Reward, RewardBalance } from '../types/reward';
import { useDeleteReward, useRedeemReward } from './useRewards';

interface Redemption {
  id: string;
  reward: Reward;
  memberId: string;
  name: string;
  /** Sterne nach dem Einlösen. */
  left: number;
}

/** Einlösen und Entfernen warten fünf Sekunden, so lange geht „Rückgängig“. */
export function useRewardActions() {
  const redeem = useRedeemReward();
  const remove = useDeleteReward();
  const redeeming = useUndoable<Redemption>({ commit: ({ reward, memberId }) => redeem.mutateAsync({ id: reward.id, memberId }), failure: 'Der Wunsch konnte nicht eingelöst werden.' });
  const removing = useUndoable<Reward>({ commit: reward => remove.mutateAsync(reward.id), failure: 'Die Belohnung konnte nicht entfernt werden.' });
  return {
    redeeming,
    removing,
    redeem: (reward: Reward, { member, points }: RewardBalance) => {
      removing.flush();
      redeeming.request({ id: `${reward.id}-${Date.now()}`, reward, memberId: member.id, name: member.name, left: points - reward.costPoints });
    },
    remove: (reward: Reward) => { redeeming.flush(); removing.request(reward); },
  };
}

export type RewardActions = ReturnType<typeof useRewardActions>;
