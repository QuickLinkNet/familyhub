import { useSearchParams } from 'react-router-dom';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { useFamilyMembers } from '../../family/hooks/useFamilyMembers';
import type { Reward } from '../types/reward';
import { nextWish, reservedPoints } from '../utils/wishes';
import type { RewardActions } from './useRewardActions';
import { useRewards } from './useRewards';

export type WishState = 'ready' | 'ready-other' | 'requested' | 'next' | 'later';

/** Gläser, Regal und Sternenbuch. Wartende Einlösungen sind schon abgezogen. */
export function useRewardsView({ redeeming, removing }: RewardActions) {
  const query = useRewards();
  const family = useFamilyMembers();
  const { user, isAdult } = useCurrentUser();
  const [params, setParams] = useSearchParams();

  const order = (family.data ?? []).map(member => member.id);
  const waiting = [...redeeming.marked.values()];
  const balances = (query.data?.balances ?? [])
    .map(balance => ({ ...balance, points: waiting.filter(entry => entry.memberId === balance.member.id).reduce((points, entry) => points - entry.reward.costPoints, balance.points) }))
    .sort((a, b) => order.indexOf(a.member.id) - order.indexOf(b.member.id));
  const children = balances.filter(balance => balance.member.role === 'CHILD');
  const savers = children.length ? children : balances;
  const rewards = (query.data?.rewards ?? []).filter(reward => !removing.marked.has(reward.id));
  const requests = query.data?.requests ?? [];

  const wanted = params.get('fuer');
  const selected = savers.find(saver => saver.member.id === wanted) ?? savers.find(saver => saver.member.id === user?.id) ?? savers[0] ?? null;
  /** Offene Anfragen merken Sterne vor, bis Eltern entscheiden. */
  const available = selected ? selected.points - reservedPoints(requests, selected.member.id) : 0;
  const next = selected && nextWish(rewards, available);

  return {
    isLoading: query.isLoading || family.isLoading,
    isError: query.isError,
    refetch: query.refetch,
    isAdult,
    savers,
    /** Eltern sparen nebenbei und stehen nur im Kopf. */
    parents: isAdult ? balances.filter(balance => !savers.includes(balance)) : [],
    selected,
    select: (memberId: string) => setParams({ fuer: memberId }, { replace: true }),
    own: balances.find(balance => balance.member.id === user?.id) ?? null,
    rewards,
    next,
    /** Sterne des gewählten Kindes abzüglich offener Anfragen. */
    available,
    activity: query.data?.activity ?? [],
    stateOf: (reward: Reward): WishState => {
      if (selected && requests.some(request => request.status === 'PENDING' && request.member.id === selected.member.id && request.reward.id === reward.id)) return 'requested';
      if (selected && available >= reward.costPoints) return isAdult || selected.member.id === user?.id ? 'ready' : 'ready-other';
      return reward.id === next?.id ? 'next' : 'later';
    },
    /** Für wen darf ich einlösen? Kinder nur für sich. */
    redeemers: isAdult ? [...savers, ...balances.filter(balance => !savers.includes(balance))] : balances.filter(balance => balance.member.id === user?.id),
  };
}

export type RewardsView = ReturnType<typeof useRewardsView>;
