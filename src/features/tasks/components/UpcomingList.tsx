import { CalendarMonthRounded, GroupRounded } from '@mui/icons-material';
import { Stack, Typography } from '@mui/material';
import { DateTile } from '../../../components/atoms/DateTile';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { PanelCard } from '../../../components/molecules/PanelCard';
import { localDate } from '../../../utils/dates';
import type { Task } from '../types/task';

export function UpcomingList({ tasks }: { tasks: Task[] }) {
  if (!tasks.length) return null;
  return (
    <PanelCard title="Demnächst" icon={<CalendarMonthRounded />}>
      {tasks.slice(0, 4).map(task => (
        <Stack key={task.id} className="fh-upcoming-row" direction="row" alignItems="center" gap={1}>
          <DateTile date={task.dueDate ?? localDate()} />
          <Typography flex={1}>{task.title}</Typography>
          {task.assignedMember
            ? <MemberAvatar name={task.assignedMember.name ?? '?'} color={task.assignedMember.color} sx={{ width: 30, height: 30 }} />
            : <GroupRounded aria-label="Alle" />}
        </Stack>
      ))}
    </PanelCard>
  );
}
