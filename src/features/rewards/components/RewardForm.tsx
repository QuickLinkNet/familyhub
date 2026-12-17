import { StarRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useState } from 'react';
import { ColorPicker } from '../../../components/molecules/ColorPicker';
import { CountedField } from '../../../components/molecules/CountedField';
import { FormField } from '../../../components/molecules/FormField';
import { IconPicker } from '../../../components/molecules/IconPicker';
import { StarPicker } from '../../../components/molecules/StarPicker';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { accentColors } from '../../../theme/paletteAccent';
import { errorMessage } from '../../../utils/errorMessage';
import { maxPrice, pricePresets, rewardIcons } from '../constants/rewardOptions';
import { useCreateReward } from '../hooks/useRewards';
import type { RewardsView } from '../hooks/useRewardsView';
import type { CreateRewardInput } from '../types/reward';
import { savingForecast } from '../utils/wishes';

export function RewardForm({ view, onClose }: { view: RewardsView; onClose: () => void }) {
  const create = useCreateReward();
  const [form, setForm] = useState<CreateRewardInput>({ title: '', description: '', costPoints: 20, icon: rewardIcons[0], color: accentColors[0] });
  const [error, setError] = useState<string | null>(null);
  const set = (change: Partial<CreateRewardInput>) => setForm(current => ({ ...current, ...change }));

  const save = async () => {
    if (create.isPending) return;
    setError(null);
    try {
      await create.mutateAsync({ ...form, title: form.title.trim(), description: form.description.trim() });
      onClose();
    } catch (cause) {
      setError(errorMessage(cause, 'Die Belohnung konnte nicht gespeichert werden.'));
    }
  };

  return (
    <ResponsiveDialog
      open
      width={640}
      eyebrow="Ins Wunschregal"
      title="Neue Belohnung"
      error={error}
      onClose={onClose}
      onSubmit={() => void save()}
      actions={<>
        <Button disabled={create.isPending} onClick={onClose}>Abbrechen</Button>
        <Button variant="contained" type="submit" disabled={create.isPending || form.title.trim().length < 2 || form.costPoints < 1}>{create.isPending ? 'Wird gespeichert …' : 'Ins Regal stellen'}</Button>
      </>}
    >
      <CountedField id="reward-title" label="Worauf freut ihr euch?" autoFocus maxLength={80} value={form.title} onChange={title => set({ title })} />
      <FormField label="Symbol"><IconPicker icons={rewardIcons} value={form.icon} onChange={icon => set({ icon })} /></FormField>
      <FormField label="Farbe"><ColorPicker label="Farbe" colors={accentColors} value={form.color} onChange={color => set({ color })} /></FormField>
      <FormField label="Wie viele Sterne?"><StarPicker label="Wie viele Sterne?" presets={pricePresets} max={maxPrice} value={form.costPoints} onChange={costPoints => set({ costPoints })} /></FormField>
      {form.costPoints > 0 && view.savers.length > 0 && <p className="fh-form-hint"><StarRounded /> {savingForecast(view.savers, form.costPoints)}</p>}
      <CountedField id="reward-description" label="Beschreibung" optional multiline maxLength={500} placeholder="Was gehört dazu?" value={form.description} onChange={description => set({ description })} />
    </ResponsiveDialog>
  );
}
