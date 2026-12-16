import { DeleteOutlineRounded, RepeatRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useState } from 'react';
import { ChoiceChips } from '../../../components/molecules/ChoiceChips';
import { CountedField } from '../../../components/molecules/CountedField';
import { DayPicker } from '../../../components/molecules/DayPicker';
import { FormField } from '../../../components/molecules/FormField';
import { PersonPicker } from '../../../components/molecules/PersonPicker';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { formatDay, localDate } from '../../../utils/dates';
import { errorMessage } from '../../../utils/errorMessage';
import type { FamilyMember } from '../../family/types/familyMember';
import { householdCategories, householdRecurrences } from '../constants/householdOptions';
import { useCreateHouseholdChore, useUpdateHouseholdChore } from '../hooks/useHousehold';
import type { HouseholdCategory, HouseholdChore, HouseholdChoreInput } from '../types/household';
import { nextDueAfter } from '../utils/householdDates';
import { HouseholdCategoryIcon } from './HouseholdCategoryIcon';

interface ChoreFormProps {
  /** Ohne Aufgabe wird eine neue angelegt. */
  chore: HouseholdChore | null;
  members: FamilyMember[];
  defaultMemberId: string;
  defaultCategory: HouseholdCategory;
  onClose: () => void;
  onDelete: (chore: HouseholdChore) => void;
}

const longDay = (value: string) => formatDay(value, { day: 'numeric', month: 'long' });
const toInput = (chore: HouseholdChore): HouseholdChoreInput => ({
  title: chore.title,
  description: chore.description ?? '',
  category: chore.category,
  assignedMemberId: chore.assignedMember.id,
  recurrence: chore.recurrence,
  nextDueDate: chore.nextDueDate,
});

export function ChoreForm({ chore, members, defaultMemberId, defaultCategory, onClose, onDelete }: ChoreFormProps) {
  const create = useCreateHouseholdChore();
  const update = useUpdateHouseholdChore();
  const [form, setForm] = useState<HouseholdChoreInput>(() => (chore ? toInput(chore) : {
    title: '', description: '', category: defaultCategory, assignedMemberId: defaultMemberId, recurrence: 'WEEKLY', nextDueDate: localDate(),
  }));
  const [error, setError] = useState<string | null>(null);
  const set = (change: Partial<HouseholdChoreInput>) => setForm(current => ({ ...current, ...change }));
  const pending = create.isPending || update.isPending;
  const repeats = chore ? null : nextDueAfter(form, localDate());
  const lastDone = chore?.lastCompletedAt ? `Zuletzt erledigt am ${longDay(localDate(new Date(chore.lastCompletedAt)))}` : 'Noch nie erledigt';

  const save = async () => {
    if (pending) return;
    setError(null);
    const input = { ...form, title: form.title.trim(), description: form.description.trim() };
    try {
      await (chore ? update.mutateAsync({ id: chore.id, input }) : create.mutateAsync(input));
      onClose();
    } catch (cause) {
      setError(errorMessage(cause, 'Die Haushaltsaufgabe konnte nicht gespeichert werden.'));
    }
  };

  return (
    <ResponsiveDialog
      open
      width={640}
      eyebrow={chore ? lastDone : 'Sehen alle in der Familie'}
      title={chore ? 'Aufgabe bearbeiten' : 'Neue Haushaltsaufgabe'}
      error={error}
      onClose={() => { if (!pending) onClose(); }}
      onSubmit={() => void save()}
      actions={<>
        {chore && <Button className="is-start" color="error" startIcon={<DeleteOutlineRounded />} disabled={pending} onClick={() => onDelete(chore)}>Löschen</Button>}
        <Button disabled={pending} onClick={onClose}>Abbrechen</Button>
        <Button variant="contained" type="submit" disabled={pending || form.title.trim().length < 2 || !form.assignedMemberId}>
          {pending ? 'Wird gespeichert …' : chore ? 'Speichern' : 'Hinzufügen'}
        </Button>
      </>}
    >
      <CountedField id="chore-title" label="Was ist zu tun?" autoFocus maxLength={120} placeholder="z. B. Biomüll rausbringen" value={form.title} onChange={title => set({ title })} />
      <FormField label="Bereich">
        <ChoiceChips label="Bereich" variant="tile" value={form.category} onChange={category => set({ category })} options={householdCategories.map(option => ({ ...option, icon: <HouseholdCategoryIcon category={option.value} /> }))} />
      </FormField>
      <FormField label="Wer ist dran?">
        <PersonPicker label="Wer ist dran?" people={members} value={form.assignedMemberId} onChange={assignedMemberId => set({ assignedMemberId })} />
      </FormField>
      <FormField label="Wie oft?">
        <ChoiceChips label="Wie oft?" value={form.recurrence} onChange={recurrence => set({ recurrence })} options={householdRecurrences} />
      </FormField>
      <FormField label="Das nächste Mal">
        <DayPicker label="Das nächste Mal" value={form.nextDueDate} onChange={nextDueDate => set({ nextDueDate })} />
      </FormField>
      {repeats && <p className="fh-form-hint"><RepeatRounded /> Danach wieder am {longDay(repeats)}</p>}
      <CountedField id="chore-note" label="Hinweis" optional multiline maxLength={600} placeholder="Was sollte man dabei beachten?" value={form.description} onChange={description => set({ description })} />
    </ResponsiveDialog>
  );
}
