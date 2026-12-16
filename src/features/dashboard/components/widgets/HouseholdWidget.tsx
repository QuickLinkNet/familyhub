import { HomeWorkRounded } from '@mui/icons-material';
import { Typography } from '@mui/material';
import { DateTile } from '../../../../components/atoms/DateTile';
import { MemberAvatar } from '../../../../components/atoms/MemberAvatar';
import { MetaChip } from '../../../../components/atoms/MetaChip';
import { WidgetCard } from '../../../../components/molecules/WidgetCard';
import { localDate } from '../../../../utils/dates';
import { useHouseholdBoard } from '../../../household/hooks/useHousehold';

export function HouseholdWidget({ now, personId }: { now: Date; personId: string }) {
  const board = useHouseholdBoard();
  const today = localDate(now);
  const chores = (board.data?.chores ?? []).filter(chore => !personId || chore.assignedMember.id === personId).sort((a, b) => a.nextDueDate.localeCompare(b.nextDueDate));
  const due = chores.filter(chore => chore.nextDueDate <= today).length;
  return (
    <WidgetCard title="Haushalt" icon={<HomeWorkRounded />} meta={due ? `${due} heute dran` : undefined} link={{ to: '/household', label: 'Plan' }} query={board}>
      {chores.length === 0 && <Typography className="fh-widget-empty">Gerade ist nichts geplant.</Typography>}
      <ul className="fh-widget-rows">
        {chores.slice(0, 4).map(chore => (
          <li key={chore.id}>
            <DateTile date={chore.nextDueDate} />
            <Typography component="span" noWrap>{chore.title}</Typography>
            {chore.nextDueDate < today && <MetaChip tone="overdue">überfällig</MetaChip>}
            <MemberAvatar name={chore.assignedMember.name} color={chore.assignedMember.color} title={chore.assignedMember.name} />
          </li>
        ))}
      </ul>
    </WidgetCard>
  );
}
