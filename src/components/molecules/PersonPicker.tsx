import { MemberAvatar } from '../atoms/MemberAvatar';
import { ChoiceChips } from './ChoiceChips';

interface PersonPickerProps {
  label: string;
  people: Array<{ id: string; name: string; color?: string | null }>;
  value: string;
  onChange: (id: string) => void;
  /** Zusätzlicher Chip für „niemand Bestimmtes“, Wert `''`. */
  nobody?: string;
}

/** Eine Person im Formular auswählen. */
export function PersonPicker({ label, people, value, onChange, nobody }: PersonPickerProps) {
  return (
    <ChoiceChips
      label={label}
      value={value}
      onChange={onChange}
      options={[
        ...(nobody ? [{ value: '', label: nobody }] : []),
        ...people.map(person => ({ value: person.id, label: person.name, icon: <MemberAvatar name={person.name} color={person.color} /> })),
      ]}
    />
  );
}
