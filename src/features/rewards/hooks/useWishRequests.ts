import { useActionFeedback } from '../../../hooks/useActionFeedback';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import type { Reward, RewardRequest } from '../types/reward';
import { reservedPoints } from '../utils/wishes';
import { useApproveRewardRequest, useDeclineRewardRequest, useRequestReward, useRewards, useWithdrawRewardRequest } from './useRewards';

/**
 * Wunschanfragen (Spec 22 §12 E2): Kinder fragen an und ziehen zurück,
 * Eltern genehmigen oder lehnen ab. Meldungen laufen über `feedback`.
 */
export function useWishRequests() {
  const { user, isAdult } = useCurrentUser();
  const query = useRewards();
  const feedback = useActionFeedback();
  const create = useRequestReward();
  const withdraw = useWithdrawRewardRequest();
  const approve = useApproveRewardRequest();
  const decline = useDeclineRewardRequest();
  const all = query.data?.requests ?? [];
  const pending = all.filter(request => request.status === 'PENDING');
  const pendingFor = (memberId: string | undefined, rewardId: string) =>
    pending.find(request => request.member.id === memberId && request.reward.id === rewardId) ?? null;

  return {
    feedback,
    busy: create.isPending || withdraw.isPending || approve.isPending || decline.isPending,
    /** Für Eltern: alle offenen. Für Kinder: eigene, auch frisch entschiedene. */
    visible: isAdult ? pending : all.filter(request => request.member.id === user?.id),
    pendingFor,
    ownPending: (rewardId: string) => pendingFor(user?.id, rewardId),
    reservedFor: (memberId: string) => reservedPoints(all, memberId),
    request: (reward: Reward) => feedback.run(() => create.mutateAsync(reward.id), {
      success: `„${reward.title}“ ist angefragt. Deine Eltern schauen bald drauf.`,
      failure: 'Der Wunsch konnte nicht angefragt werden.',
    }),
    withdraw: (request: RewardRequest) => feedback.run(() => withdraw.mutateAsync(request.id), {
      success: `Anfrage für „${request.reward.title}“ zurückgezogen.`,
      failure: 'Die Anfrage konnte nicht zurückgezogen werden.',
    }),
    approve: (request: RewardRequest) => feedback.run(() => approve.mutateAsync(request.id), {
      success: `Genehmigt: ${request.member.name} löst „${request.reward.title}“ ein.`,
      failure: 'Die Anfrage konnte nicht genehmigt werden.',
    }),
    decline: (request: RewardRequest, reason: string) => feedback.run(() => decline.mutateAsync({ id: request.id, reason: reason.trim() }), {
      success: `Anfrage von ${request.member.name} abgelehnt.`,
      failure: 'Die Anfrage konnte nicht abgelehnt werden.',
    }),
  };
}

export type WishRequests = ReturnType<typeof useWishRequests>;
