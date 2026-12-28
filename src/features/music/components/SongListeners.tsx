import { FormField } from '../../../components/molecules/FormField';
import { PeoplePicker } from '../../../components/molecules/PeoplePicker';
import type { FamilyMember } from '../../family/types/familyMember';

/** Für wen ein Lied ist. Alle oder niemand gewählt heißt: für alle Kinder, auch für spätere. */
export function SongListeners({ kids, value, onChange }: { kids: FamilyMember[]; value: string[]; onChange: (ids: string[]) => void }) {
  if (!kids.length) return null;
  const everyone = kids.every(kid => value.includes(kid.id));
  return (
    <FormField label="Für wen?" note={!value.length || everyone ? 'für alle Kinder' : undefined}>
      <PeoplePicker label="Für wen?" people={kids} value={value} onChange={onChange} />
    </FormField>
  );
}

/** Speichert „alle“ als leere Liste. */
export const listenersToSave = (kids: FamilyMember[], value: string[]) => (kids.every(kid => value.includes(kid.id)) ? [] : value);
