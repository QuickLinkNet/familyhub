import { AccessTimeRounded, LockRounded, RepeatRounded } from '@mui/icons-material';
import { CheckControl } from '../../../components/atoms/CheckControl';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { MetaChip } from '../../../components/atoms/MetaChip';
import { EntryRow } from '../../../components/molecules/EntryRow';
import { overdueSince } from '../../../utils/dates';
import { categoryLabel, recurrenceLabel } from '../constants/householdOptions';
import type { HouseholdChore } from '../types/household';
import { HouseholdCategoryIcon } from './HouseholdCategoryIcon';

interface ChoreRowProps {
  chore: HouseholdChore;
  today: string;
  done: boolean;
  canComplete: boolean;
  onComplete: () => void;
  onOpen: () => void;
  /** Nur für Erwachsene. */
  onEdit?: () => void;
  onDelete?: () => void;
}

export const lockText = (chore: HouseholdChore) => `Nur ${chore.assignedMember.name} oder ein Elternteil kann das abhaken.`;

export function ChoreRow({ chore, today, done, canComplete, onComplete, onOpen, onEdit, onDelete }: ChoreRowProps) {
  const { title, assignedMember: member } = chore;
  const overdue = chore.nextDueDate < today && !done;
  const since = overdueSince(chore.nextDueDate, today);
  return (
    <EntryRow
      title={title}
      note={chore.description}
      tone={overdue ? 'overdue' : undefined}
      done={done}
      onOpen={onOpen}
      onToggle={canComplete && !done ? onComplete : undefined}
      onEdit={onEdit}
      onDelete={onDelete}
      leading={canComplete
        ? <CheckControl checked={done} disabled={done} color={member.color} label={`${title} erledigt, ${member.name}${overdue ? `, überfällig ${since.toLowerCase()}` : ''}`} onChange={onComplete} />
        : <span className="fh-entry-lock" role="img" aria-label={lockText(chore)} title={lockText(chore)}><LockRounded /></span>}
      chips={<>
        {overdue && <MetaChip tone="overdue" icon={<AccessTimeRounded />}>{since}</MetaChip>}
        <span className="fh-chore-room"><MetaChip icon={<HouseholdCategoryIcon category={chore.category} />}>{categoryLabel(chore.category)}</MetaChip></span>
        <MetaChip icon={<RepeatRounded />}>{recurrenceLabel(chore.recurrence)}</MetaChip>
      </>}
      person={<><MemberAvatar name={member.name} color={member.color} /><span>{member.name}</span></>}
    />
  );
}
