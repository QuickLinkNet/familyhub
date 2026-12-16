import { CheckCircleRounded, EditRounded, LockRounded, RadioButtonUncheckedRounded } from '@mui/icons-material';
import { IconButton, Stack, Typography } from '@mui/material';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { resolveMemberColor } from '../../../theme/memberPalette';
import type { SchoolItem } from '../types/school';
import { itemLabel } from '../utils/schoolPresentation';
import { shortDate } from '../utils/schoolDates';

interface Props {
  item: SchoolItem;
  canEdit: boolean;
  canToggle: boolean;
  onToggle: () => void;
  onEdit: () => void;
}

export function SchoolItemCard({ item, canEdit, canToggle, onToggle, onEdit }: Props) {
  const done = item.completedAt !== null;
  const overdue = !done && item.dueDate < new Date().toISOString().slice(0, 10);
  return (
    <article className={`fh-school-item${done ? ' is-done' : ''}${overdue ? ' is-overdue' : ''}`}>
      {canToggle ? (
        <IconButton className="fh-school-item-check" aria-label={done ? 'Wieder öffnen' : 'Als erledigt markieren'} onClick={onToggle}>
          {done ? <CheckCircleRounded /> : <RadioButtonUncheckedRounded />}
        </IconButton>
      ) : (
        <span className="fh-school-item-check is-readonly" role="img" aria-label="Nur lesbar: Eintrag eines Geschwisters"><LockRounded /></span>
      )}
      <Stack className="fh-school-item-copy" spacing={0.4}>
        <span className="fh-school-item-type">{itemLabel(item.itemType)}</span>
        <Typography className="fh-school-item-title">{item.title}</Typography>
        <Typography className="fh-school-item-subject">{item.subject} · {overdue ? 'Überfällig' : shortDate(item.dueDate)}</Typography>
        {item.description && <Typography className="fh-school-item-description">{item.description}</Typography>}
      </Stack>
      <Stack className="fh-school-item-member" alignItems="center" gap={0.4}>
        <MemberAvatar name={item.member.name} color={resolveMemberColor(item.member)} sx={{ width: 32, height: 32, fontSize: 13 }} />
        <Typography variant="caption">{item.member.name}</Typography>
      </Stack>
      {canEdit && !done && <IconButton aria-label="Schuleintrag bearbeiten" onClick={onEdit}><EditRounded /></IconButton>}
    </article>
  );
}
