import { CardGiftcardRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useState } from 'react';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { Stars } from '../../../components/atoms/Stars';
import { ChoiceChips } from '../../../components/molecules/ChoiceChips';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import type { RewardsView } from '../hooks/useRewardsView';
import type { Reward, RewardBalance } from '../types/reward';

interface RedeemDialogProps {
  view: RewardsView;
  reward: Reward;
  onClose: () => void;
  onRedeem: (person: RewardBalance) => void;
}

/** Einlösen fragt immer mit der Rechnung nach. Erwachsene wählen, für wen; Kinder schicken eine Anfrage. */
export function RedeemDialog({ view, reward, onClose, onRedeem }: RedeemDialogProps) {
  const able = view.redeemers.filter(person => person.points >= reward.costPoints);
  const [memberId, setMemberId] = useState(view.selected?.member.id ?? '');
  const person = able.find(entry => entry.member.id === memberId) ?? able[0];
  const choices = view.redeemers.filter(entry => view.savers.includes(entry) || able.includes(entry));
  return (
    <ResponsiveDialog
      open
      width={480}
      symbol={{ icon: reward.icon }}
      title={reward.title}
      onClose={onClose}
      onSubmit={() => { if (person) onRedeem(person); }}
      actions={<>
        <Button onClick={onClose}>Weiter sparen</Button>
        <Button variant="contained" type="submit" disabled={!person} startIcon={<CardGiftcardRounded />}>{view.isAdult ? 'Jetzt einlösen' : 'Wunsch anfragen'}</Button>
      </>}
    >
      {view.isAdult && (
        <ChoiceChips
          className="fh-redeem-people"
          label="Wer löst ein?"
          value={person?.member.id ?? ''}
          onChange={setMemberId}
          options={choices.map(({ member, points }) => ({ value: member.id, icon: <MemberAvatar name={member.name} color={member.color} />, label: <>{member.name} · <Stars value={points} /></>, disabled: points < reward.costPoints }))}
        />
      )}
      {person && (
        <p className="fh-redeem-sum">
          <span><strong>{person.points}</strong>{view.isAdult ? `hat ${person.member.name}` : 'hast du'}</span>−
          <span><strong>{reward.costPoints}</strong>kostet</span>=
          <span><strong>{person.points - reward.costPoints}</strong>bleiben</span>
        </p>
      )}
      {!view.isAdult && <p className="fh-form-hint">Deine Eltern bekommen Bescheid. Die Sterne gehen erst weg, wenn sie Ja sagen.</p>}
    </ResponsiveDialog>
  );
}
