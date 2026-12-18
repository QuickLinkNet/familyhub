import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { useRewards } from '../../rewards/hooks/useRewards';
import { jarShare, nextWish } from '../../rewards/utils/wishes';

/** Eigener Sternestand und nächster Wunsch. Keine Geschwister-Gläser (Spec 22, §9). */
export function useKidStars(unsaved = 0) {
  const { user } = useCurrentUser();
  const query = useRewards();
  const balance = query.data?.balances.find(entry => entry.member.id === user?.id) ?? null;
  const rewards = query.data?.rewards ?? [];
  const points = (balance?.points ?? 0) + unsaved;
  const wish = nextWish(rewards, points);
  return {
    query,
    points,
    wish,
    /** Alles im Regal ist bezahlbar. */
    enough: !wish && rewards.length > 0,
    hasRewards: rewards.length > 0,
    /** Füllstand des Glases bis zum nächsten Wunsch. */
    share: jarShare(rewards, points),
  };
}
