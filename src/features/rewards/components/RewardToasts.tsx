import { DeferredToast } from '../../../components/molecules/DeferredToast';
import type { RewardActions } from '../hooks/useRewardActions';
import { starsLabel } from '../utils/wishes';

export function RewardToasts({ actions: { redeeming, removing } }: { actions: RewardActions }) {
  const redeemed = redeeming.pending;
  return (
    <>
      <DeferredToast deferred={redeeming} message={redeemed && <><strong>Eingelöst, viel Spaß!</strong><small>{redeemed.name} hat noch {starsLabel(redeemed.left)}</small></>} />
      <DeferredToast deferred={removing} message={removing.pending && `„${removing.pending.title}“ ist aus dem Regal`} />
    </>
  );
}
