import { Button } from '@mui/material';
import { useState } from 'react';
import { CountedField } from '../../../components/molecules/CountedField';
import { FormField } from '../../../components/molecules/FormField';
import { PersonPicker } from '../../../components/molecules/PersonPicker';
import { StarPicker } from '../../../components/molecules/StarPicker';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { errorMessage } from '../../../utils/errorMessage';
import { bonusPresets, maxBonus } from '../constants/rewardOptions';
import { useAddBonus } from '../hooks/useRewards';
import type { RewardsView } from '../hooks/useRewardsView';
import { starsLabel } from '../utils/wishes';

/** Überraschungs-Sterne von den Eltern. */
export function BonusForm({ view, onClose }: { view: RewardsView; onClose: () => void }) {
  const bonus = useAddBonus();
  const [memberId, setMemberId] = useState(view.selected?.member.id ?? '');
  const [points, setPoints] = useState(3);
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    if (bonus.isPending) return;
    setError(null);
    try {
      await bonus.mutateAsync({ memberId, points, reason: reason.trim() });
      onClose();
    } catch (cause) {
      setError(errorMessage(cause, 'Der Bonus konnte nicht vergeben werden.'));
    }
  };

  return (
    <ResponsiveDialog
      open
      width={640}
      eyebrow="Überraschung"
      title="Bonus-Sterne"
      error={error}
      onClose={onClose}
      onSubmit={() => void save()}
      actions={<>
        <Button disabled={bonus.isPending} onClick={onClose}>Abbrechen</Button>
        <Button variant="contained" type="submit" disabled={bonus.isPending || !memberId || points < 1 || reason.trim().length < 2}>{bonus.isPending ? 'Wird gespeichert …' : points > 0 ? `${starsLabel(points)} schenken` : 'Sterne schenken'}</Button>
      </>}
    >
      <FormField label="Für wen?"><PersonPicker label="Für wen?" people={view.redeemers.map(person => person.member)} value={memberId} onChange={setMemberId} /></FormField>
      <FormField label="Wie viele?"><StarPicker label="Wie viele?" presets={bonusPresets} max={maxBonus} value={points} onChange={setPoints} /></FormField>
      <CountedField id="bonus-reason" label="Wofür?" maxLength={160} placeholder="Zum Beispiel: beim Aufräumen geholfen" value={reason} onChange={setReason} />
    </ResponsiveDialog>
  );
}
