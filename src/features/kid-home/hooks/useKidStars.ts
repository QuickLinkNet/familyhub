import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { useRewards } from '../../rewards/hooks/useRewards';
import { jarShare, nextWish, reservedPoints } from '../../rewards/utils/wishes';

/** Eigener Sternestand, nächster Wunsch und offene Anfrage. Keine Geschwister-Gläser (Spec 22, §9). */
export function useKidStars(unsaved = 0) {
  const { user } = useCurrentUser();
  const query = useRewards();
  const balance = query.data?.balances.find(entry => entry.member.id === user?.id) ?? null;
  const rewards = query.data?.rewards ?? [];
  const requests = (query.data?.requests ?? []).filter(request => request.member.id === user?.id);
  const points = (balance?.points ?? 0) + unsaved;
  const wish = nextWish(rewards, points);
  const pending = requests.find(request => request.status === 'PENDING') ?? null;
  /** Gespeicherte Sterne abzüglich offener Anfragen: so viel darf noch angefragt werden. */
  const available = (balance?.points ?? 0) - reservedPoints(requests, user?.id ?? '');
  const requestable = rewards
    .filter(reward => reward.costPoints <= available && !requests.some(request => request.status === 'PENDING' && request.reward.id === reward.id))
    .sort((a, b) => b.costPoints - a.costPoints)[0] ?? null;
  return {
    query,
    points,
    wish,
    /** Alles im Regal ist bezahlbar. */
    enough: !wish && rewards.length > 0,
    hasRewards: rewards.length > 0,
    /** Füllstand des Glases bis zum nächsten Wunsch. */
    share: jarShare(rewards, points),
    /** Offene Anfrage, die das Kind zurückziehen kann. */
    pending,
    /** Größter Wunsch, für den die Sterne schon reichen. */
    requestable,
    /** Frisch abgelehnte Anfrage mit Begründung. */
    declined: requests.find(request => request.status === 'DECLINED') ?? null,
  };
}
