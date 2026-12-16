import { DeleteOutlineRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useState } from 'react';
import { ColorPicker } from '../../../components/molecules/ColorPicker';
import { CountedField } from '../../../components/molecules/CountedField';
import { DayPicker } from '../../../components/molecules/DayPicker';
import { FormField } from '../../../components/molecules/FormField';
import { IconPicker } from '../../../components/molecules/IconPicker';
import { NumberStepper } from '../../../components/molecules/NumberStepper';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { resolveMemberColor } from '../../../theme/memberPalette';
import { accentColors } from '../../../theme/paletteAccent';
import { errorMessage } from '../../../utils/errorMessage';
import { goalIcons } from '../constants/goalOptions';
import { useCreateFamilyGoal, useUpdateFamilyGoal } from '../hooks/useFamilyGoals';
import type { FamilyGoal, FamilyGoalInput } from '../types/familyGoal';

interface GoalFormProps {
  /** Ohne Ziel wird ein neues angelegt. */
  goal: FamilyGoal | null;
  onClose: () => void;
  onDelete: (goal: FamilyGoal) => void;
}

export function GoalForm({ goal, onClose, onDelete }: GoalFormProps) {
  const create = useCreateFamilyGoal();
  const update = useUpdateFamilyGoal();
  const [form, setForm] = useState<FamilyGoalInput>({
    title: goal?.title ?? '',
    description: goal?.description ?? '',
    icon: goal?.icon ?? goalIcons[0],
    color: goal ? resolveMemberColor(goal.color) : accentColors[1],
    targetValue: goal?.targetValue ?? 10,
    dueDate: goal?.dueDate ?? '',
  });
  const [error, setError] = useState<string | null>(null);
  const set = (change: Partial<FamilyGoalInput>) => setForm(current => ({ ...current, ...change }));
  const pending = create.isPending || update.isPending;

  const save = async () => {
    if (pending) return;
    setError(null);
    const input = { ...form, title: form.title.trim(), description: form.description.trim() };
    try {
      await (goal ? update.mutateAsync({ id: goal.id, input }) : create.mutateAsync(input));
      onClose();
    } catch (cause) {
      setError(errorMessage(cause, 'Das Ziel konnte nicht gespeichert werden.'));
    }
  };

  return (
    <ResponsiveDialog
      open
      width={640}
      eyebrow="Für die ganze Familie"
      title={goal ? 'Ziel bearbeiten' : 'Neues Ziel'}
      error={error}
      onClose={onClose}
      onSubmit={() => void save()}
      actions={<>
        {goal && <Button className="is-start" color="error" startIcon={<DeleteOutlineRounded />} disabled={pending} onClick={() => onDelete(goal)}>Löschen</Button>}
        <Button disabled={pending} onClick={onClose}>Abbrechen</Button>
        <Button variant="contained" type="submit" disabled={pending || form.title.trim().length < 2}>{pending ? 'Wird gespeichert …' : goal ? 'Speichern' : 'Ziel anlegen'}</Button>
      </>}
    >
      <CountedField id="goal-title" label="Was möchten wir gemeinsam schaffen?" autoFocus={!goal} maxLength={100} value={form.title} onChange={title => set({ title })} />
      <FormField label="Symbol"><IconPicker icons={goalIcons} value={form.icon} onChange={icon => set({ icon })} /></FormField>
      <FormField label="Farbe"><ColorPicker label="Farbe" colors={accentColors} value={form.color} onChange={color => set({ color })} /></FormField>
      <div className="fh-form-pair">
        <FormField label="Wie viele Schritte?"><NumberStepper label="Wie viele Schritte?" unit="Schritte" min={Math.max(2, goal?.currentValue ?? 2)} max={100} value={form.targetValue} onChange={targetValue => set({ targetValue })} /></FormField>
        <FormField label="Bis wann?" optional><DayPicker label="Bis wann?" none="Ohne" value={form.dueDate} onChange={dueDate => set({ dueDate })} /></FormField>
      </div>
      <CountedField id="goal-description" label="Warum ist uns das wichtig?" optional multiline maxLength={500} placeholder="Zum Beispiel: mehr Zeit zusammen" value={form.description} onChange={description => set({ description })} />
    </ResponsiveDialog>
  );
}
