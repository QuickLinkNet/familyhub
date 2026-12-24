import { ChevronLeftRounded, ChevronRightRounded, GroupRounded } from '@mui/icons-material';
import { IconButton } from '@mui/material';
import { ChoiceChips } from '../../../components/molecules/ChoiceChips';
import { addDays, localDate, parseDay } from '../../../utils/dates';
import type { BoardKid, BoardWeek } from '../types/board';
import { weekDistance } from '../utils/boardView';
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

/** Blättert durch die Wochen. Nach dieser Woche ist Schluss. */
export function WeekSwitcher({ week, onChange }: { week: BoardWeek; onChange: (day: string) => void }) {
  const move = (days: number) => localDate(addDays(parseDay(week.weekStart), days));
  return (
    <div className="fh-week-switcher" role="group" aria-label="Woche wählen">
      <IconButton aria-label="Vorherige Woche" onClick={() => onChange(move(-7))}><ChevronLeftRounded /></IconButton>
      <span aria-live="polite">{weekDistance(week.weekStart, week.today)}</span>
      <IconButton aria-label="Nächste Woche" disabled={week.isCurrentWeek} onClick={() => onChange(move(7))}><ChevronRightRounded /></IconButton>
    </div>
  );
}
