import { GroupRounded } from '@mui/icons-material';
import { ChoiceChips } from '../../../components/molecules/ChoiceChips';
import type { BoardKid } from '../types/board';
import { Magnet } from './Magnet';

interface KidFilterProps {
  kids: BoardKid[];
  value: string;
  onChange: (value: string) => void;
  /** Kinder wählen nur zwischen „Meine Tafel“ und allen. */
  ownId?: string;
}

/** Wessen Tafel? Leerer Wert heißt alle. */
export function KidFilter({ kids, value, onChange, ownId }: KidFilterProps) {
  const people = ownId ? kids.filter(kid => kid.id === ownId) : kids;
  const everyone = { value: '', label: 'Alle', icon: <GroupRounded className="fh-choice-group" /> };
  const each = people.map(kid => ({ value: kid.id, label: ownId ? 'Meine Tafel' : kid.name, icon: <Magnet kid={kid} size="small" /> }));
  return <ChoiceChips className="fh-person-filter" label="Wessen Tafel?" scroll value={value} onChange={onChange} options={ownId ? [...each, everyone] : [everyone, ...each]} />;
}
