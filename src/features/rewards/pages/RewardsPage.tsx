import { Box, Skeleton } from '@mui/material';
import { useState } from 'react';
import { LoadErrorPanel } from '../../../components/molecules/StatePanel';
import { UndoToast } from '../../../components/molecules/UndoToast';
import { useCreateParam } from '../../../hooks/useCreateParam';
import { useHotkey } from '../../../hooks/useHotkey';
import { BonusForm } from '../components/BonusForm';
import { RedeemDialog } from '../components/RedeemDialog';
import { RewardDetail } from '../components/RewardDetail';
import { RewardForm } from '../components/RewardForm';
import { RewardShelf } from '../components/RewardShelf';
import { ParentBalances, RewardsHeader } from '../components/RewardsHeader';
import { RewardToasts } from '../components/RewardToasts';
import { StarBook } from '../components/StarBook';
import { StarJars } from '../components/StarJars';
import { WishRequestsPanel } from '../components/WishRequestsPanel';
import { useRewardActions } from '../hooks/useRewardActions';
import { useRewardsView } from '../hooks/useRewardsView';
import { useWishRequests } from '../hooks/useWishRequests';
import type { Reward } from '../types/reward';

type OpenDialog = { kind: 'create' | 'bonus' } | { kind: 'detail' | 'redeem'; reward: Reward };

export function RewardsPage() {
  const actions = useRewardActions();
  const view = useRewardsView(actions);
  const wishes = useWishRequests();
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const ready = !view.isLoading && !view.isError;
  const close = () => setDialog(null);
  const create = () => { if (view.isAdult) setDialog({ kind: 'create' }); };
  useHotkey('n', create, ready && !dialog);
  useCreateParam(ready, create);

  const remove = (reward: Reward) => { close(); actions.remove(reward); };
  const withdraw = (reward: Reward) => { const request = wishes.ownPending(reward.id); if (request) void wishes.withdraw(request); };
  return (
    <Box className="fh-rewards">
      <RewardsHeader view={view} ready={ready} onBonus={() => setDialog({ kind: 'bonus' })} onCreate={create} />
      {view.isError && <LoadErrorPanel description="Die Schatzkiste konnte nicht geladen werden." onRetry={() => void view.refetch()} />}
      {view.isLoading && (
        <Box className="fh-side-layout" aria-label="Schatzkiste wird geöffnet">
          <div className="fh-rewards-main"><div className="fh-jars"><Skeleton variant="rounded" /><Skeleton variant="rounded" /><Skeleton variant="rounded" /></div><Skeleton variant="rounded" height="100%" /></div>
          <Skeleton variant="rounded" height="100%" />
        </Box>
      )}
      {ready && <WishRequestsPanel wishes={wishes} isAdult={view.isAdult} />}
      {ready && (
        <Box className="fh-side-layout">
          <div className="fh-rewards-main">
            <StarJars view={view} />
            <RewardShelf view={view} onCreate={create} onOpen={reward => setDialog({ kind: 'detail', reward })} onRedeem={reward => setDialog({ kind: 'redeem', reward })} onWithdraw={view.isAdult ? undefined : withdraw} onRemove={remove} />
          </div>
          <StarBook entries={view.activity} />
          <ParentBalances view={view} className="is-foot" />
        </Box>
      )}
      {dialog?.kind === 'create' && <RewardForm view={view} onClose={close} />}
      {dialog?.kind === 'bonus' && <BonusForm view={view} onClose={close} />}
      {dialog?.kind === 'detail' && <RewardDetail view={view} reward={dialog.reward} onClose={close} onRedeem={() => setDialog({ kind: 'redeem', reward: dialog.reward })} onRemove={() => remove(dialog.reward)} />}
      {dialog?.kind === 'redeem' && <RedeemDialog view={view} reward={dialog.reward} onClose={close} onRedeem={person => { close(); if (view.isAdult) actions.redeem(dialog.reward, person); else void wishes.request(dialog.reward); }} />}
      <RewardToasts actions={actions} />
      <UndoToast message={wishes.feedback.message} error={wishes.feedback.isError} />
    </Box>
  );
}
