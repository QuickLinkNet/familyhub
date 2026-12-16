import { Button } from '@mui/material';
import { useState } from 'react';
import { ChoiceChips } from '../../../components/molecules/ChoiceChips';
import { ColorPicker } from '../../../components/molecules/ColorPicker';
import { CountedField } from '../../../components/molecules/CountedField';
import { FormField } from '../../../components/molecules/FormField';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { memberColors, resolveMemberColor } from '../../../theme/memberPalette';
import { paletteAccent } from '../../../theme/paletteAccent';
import { errorMessage } from '../../../utils/errorMessage';
import { listColors, listIcons, visibilityOptions } from '../constants/listOptions';
import { useCreateFamilyList, useUpdateFamilyList } from '../hooks/useFamilyLists';
import type { FamilyList, FamilyListInput } from '../types/familyList';
import { ListCover } from './ListCover';

interface ListFormProps {
  /** Ohne Liste wird eine neue angelegt. */
  list: FamilyList | null;
  lists: FamilyList[];
  isAdult: boolean;
  userId: string | null;
  onClose: () => void;
  onSaved: (listId: string) => void;
}

function initialForm(list: FamilyList | null, lists: FamilyList[]): FamilyListInput {
  if (list) return { name: list.name, description: list.description ?? '', icon: list.icon, color: resolveMemberColor(list.color), visibility: list.visibility };
  const used = new Set(lists.map(other => resolveMemberColor(other.color)));
  return { name: '', description: '', icon: listIcons[0], color: listColors.find(color => !used.has(color)) ?? memberColors[0], visibility: 'FAMILY' };
}

export function ListForm({ list, lists, isAdult, userId, onClose, onSaved }: ListFormProps) {
  const create = useCreateFamilyList();
  const update = useUpdateFamilyList();
  const [initial] = useState(() => initialForm(list, lists));
  const [form, setForm] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [warned, setWarned] = useState(false);
  const set = (change: Partial<FamilyListInput>) => setForm(current => ({ ...current, ...change }));
  const pending = create.isPending || update.isPending;
  const dirty = JSON.stringify(form) !== JSON.stringify(initial);
  const visibilities = visibilityOptions.filter(({ value }) => value === form.visibility
    || value === 'FAMILY'
    || (value === 'ADULTS' && isAdult)
    || (value === 'PRIVATE' && (!list || list.createdBy.id === userId)));

  const leave = () => {
    if (pending) return;
    if (!dirty || warned) return onClose();
    setWarned(true);
    setError('Noch nicht gespeichert. Nochmal schließen verwirft deine Eingaben.');
  };
  const save = async () => {
    if (pending) return;
    setError(null);
    const input = { ...form, name: form.name.trim(), description: form.description.trim() };
    try {
      if (list) {
        await update.mutateAsync({ id: list.id, list: input });
        onSaved(list.id);
      } else {
        const known = new Set(lists.map(other => other.id));
        const created = (await create.mutateAsync(input)).find(other => !known.has(other.id));
        onSaved(created?.id ?? '');
      }
    } catch (cause) {
      setError(errorMessage(cause, 'Die Liste konnte nicht gespeichert werden.'));
    }
  };

  return (
    <ResponsiveDialog
      open
      eyebrow="Listen"
      title={list ? 'Liste bearbeiten' : 'Neue Liste'}
      error={error}
      onClose={leave}
      onSubmit={() => void save()}
      actions={<>
        <Button disabled={pending} onClick={onClose}>Abbrechen</Button>
        <Button variant="contained" type="submit" disabled={pending || form.name.trim().length < 2}>{pending ? 'Wird gespeichert …' : list ? 'Speichern' : 'Anlegen'}</Button>
      </>}
    >
      <div className="fh-list-form-top">
        <ListCover icon={form.icon} name={form.name.trim() || 'Neue Liste'} color={form.color} />
        <div>
          <CountedField id="list-name" label="Name" autoFocus maxLength={70} value={form.name} onChange={name => set({ name })} />
          <CountedField id="list-description" label="Beschreibung" optional maxLength={240} value={form.description} onChange={description => set({ description })} />
        </div>
      </div>
      <FormField label="Symbol">
        <ChoiceChips label="Symbol" variant="swatch" value={form.icon} onChange={icon => set({ icon })} options={listIcons.map(icon => ({ value: icon, label: icon, name: `Symbol ${icon}` }))} />
      </FormField>
      <FormField label={`Farbe · ${paletteAccent(form.color).label}`}>
        <ColorPicker label="Farbe" colors={listColors} value={form.color} onChange={color => set({ color })} />
      </FormField>
      <FormField label="Wer sieht es?">
        <ChoiceChips
          className="fh-visibility"
          label="Wer sieht es?"
          variant="tile"
          value={form.visibility}
          onChange={visibility => set({ visibility })}
          options={visibilities.map(({ value, label, hint, Icon }) => ({ value, icon: <Icon />, label: <><strong>{label}</strong><small>{hint}</small></> }))}
        />
      </FormField>
    </ResponsiveDialog>
  );
}
