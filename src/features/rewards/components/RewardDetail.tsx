import { CardGiftcardRounded, DeleteOutlineRounded } from '@mui/icons-material';
import { Button, IconButton, Typography } from '@mui/material';
import { MeterBar } from '../../../components/atoms/MeterBar';
import { Stars } from '../../../components/atoms/Stars';
import { PersonRow } from '../../../components/molecules/PersonRow';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { resolveMemberColor } from '../../../theme/memberPalette';
import type { RewardsView } from '../hooks/useRewardsView';
import type { Reward } from '../types/reward';

interface RewardDetailProps {
  view: RewardsView;
  reward: Reward;
  onClose: () => void;
  onRedeem: () => void;
  onRemove: () => void;
}

export function RewardDetail({ view, reward, onClose, onRedeem, onRemove }: RewardDetailProps) {
  const cost = reward.costPoints;
  const requested = !view.isAdult && view.stateOf(reward) === 'requested';
  const affordable = view.isAdult ? view.redeemers.some(person => person.points >= cost) : view.stateOf(reward) === 'ready';
  return (
    <ResponsiveDialog
      open
      width={480}
      symbol={reward}
      title={reward.title}
      onClose={onClose}
      actions={<>
        {view.isAdult && <IconButton color="error" aria-label="Aus dem Regal nehmen" onClick={onRemove}><DeleteOutlineRounded /></IconButton>}
        {requested && <Button disabled>Angefragt ⏳</Button>}
        {!requested && (affordable
          ? <Button variant="contained" startIcon={<CardGiftcardRounded />} onClick={onRedeem}>{view.isAdult ? 'Einlösen' : 'Wunsch anfragen'}</Button>
          : <Button onClick={onClose}>Weiter sparen</Button>)}
      </>}
    >
      <Typography color="text.secondary" textAlign="center">{reward.description ?? <>Kostet <Stars value={cost} /></>}</Typography>
      <div className="fh-person-rows" role="list">
        {view.savers.map(({ member, points }) => (
          <PersonRow key={member.id} person={member} title={member.name} note="" end={points >= cost ? 'reicht' : <>noch <Stars value={cost - points} /></>}>
            <MeterBar value={Math.max(0, points)} max={cost} color={resolveMemberColor(member)} label={`${member.name} hat ${points} von ${cost} Sternen`} />
          </PersonRow>
        ))}
      </div>
    </ResponsiveDialog>
  );
}
