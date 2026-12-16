import { GroupRounded } from '@mui/icons-material';
import { MemberAvatar } from '../atoms/MemberAvatar';
import { ChoiceChips } from './ChoiceChips';

interface Person { id: string; name: string; color?: string | null }

interface PersonFilterProps {
  label: string;
  people: Person[];
  value: string;
  onChange: (value: string) => void;
  currentUserId?: string | null;
  /** Zusätzlicher Chip für Einträge ohne Person, Wert `shared`. */
  shared?: string;
  /** Anzahl je Person, `''` steht für alle. Ohne Angabe bleiben die Zahlen weg. */
  countFor?: (id: string) => number;
}

/** Personen-Leiste über einer Seite: „Alle“ und jede Person mit ihrer Anzahl. */
export function PersonFilter({ label, people, value, onChange, currentUserId, shared, countFor }: PersonFilterProps) {
  return (
    <ChoiceChips
      className="fh-person-filter"
      label={label}
      scroll
      value={value}
      onChange={onChange}
      options={[
        { value: '', label: 'Alle', icon: <GroupRounded className="fh-choice-group" />, count: countFor?.('') },
        ...(shared ? [{ value: 'shared', label: shared, icon: <GroupRounded className="fh-choice-group" />, count: countFor?.('shared') }] : []),
        ...people.map(person => ({
          value: person.id,
          label: person.id === currentUserId ? `${person.name} (ich)` : person.name,
          icon: <MemberAvatar name={person.name} color={person.color} />,
          count: countFor?.(person.id),
        })),
      ]}
    />
  );
}
