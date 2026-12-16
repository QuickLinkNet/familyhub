import { CalendarMonthRounded, DeleteOutlineRounded, EditRounded, LockRounded, RepeatRounded } from '@mui/icons-material';
import { Button, Typography } from '@mui/material';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { formatDay, overdueSince } from '../../../utils/dates';
import { categoryLabel, recurrenceLabel } from '../constants/householdOptions';
import type { HouseholdChore } from '../types/household';
import { lockText } from './ChoreRow';

interface ChoreDetailProps {
  chore: HouseholdChore;
  today: string;
  canComplete: boolean;
  canManage: boolean;
  onClose: () => void;
  onComplete: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

/** Einzelheiten einer Aufgabe. Hier lässt sie sich auch vorzeitig erledigen. */
export function ChoreDetail({ chore, today, canComplete, canManage, onClose, onComplete, onEdit, onDelete }: ChoreDetailProps) {
  const day = formatDay(chore.nextDueDate, { weekday: 'long', day: 'numeric', month: 'long' });
  const due = chore.nextDueDate < today ? `${overdueSince(chore.nextDueDate, today)} überfällig` : chore.nextDueDate === today ? 'Heute dran' : day;
  return (
    <ResponsiveDialog
      open
      width={440}
      eyebrow={categoryLabel(chore.category)}
      title={chore.title}
      onClose={onClose}
      actions={<>
        {canManage && <Button className="is-start" color="error" startIcon={<DeleteOutlineRounded />} onClick={onDelete}>Löschen</Button>}
        {canManage && <Button startIcon={<EditRounded />} onClick={onEdit}>Bearbeiten</Button>}
        <Button variant="contained" onClick={canComplete ? onComplete : onClose}>{canComplete ? 'Erledigt' : 'Schließen'}</Button>
      </>}
    >
      <ul className="fh-facts">
        <li><MemberAvatar name={chore.assignedMember.name} color={chore.assignedMember.color} /><strong>{chore.assignedMember.name}</strong></li>
        <li><CalendarMonthRounded />{due}</li>
        <li><RepeatRounded />{recurrenceLabel(chore.recurrence)}</li>
        {!canComplete && <li><LockRounded />{lockText(chore)}</li>}
      </ul>
      {chore.description && <Typography color="text.secondary" whiteSpace="pre-wrap">{chore.description}</Typography>}
    </ResponsiveDialog>
  );
}
