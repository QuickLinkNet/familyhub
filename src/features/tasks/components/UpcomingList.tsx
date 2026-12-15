import { CalendarMonthRounded, GroupRounded } from '@mui/icons-material';
import { Box, Stack, Typography } from '@mui/material';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import type { Task } from '../types/task';
import { formatDueDate } from '../utils/taskPresentation';

export function UpcomingList({ tasks }: { tasks: Task[] }) {
  if (!tasks.length) return null;
  return (
    <Stack className="fh-tasks-aside-card fh-upcoming-panel" component="section" gap={1}>
      <Typography className="fh-aside-title"><CalendarMonthRounded /> Demnächst</Typography>
      {tasks.slice(0, 4).map(task => (
        <Stack key={task.id} className="fh-upcoming-row" direction="row" alignItems="center" gap={1}>
          <Box className="fh-upcoming-date">{formatDueDate(task.dueDate)}</Box>
          <Typography flex={1}>{task.title}</Typography>
          {task.assignedMember
            ? <MemberAvatar name={task.assignedMember.name ?? '?'} color={task.assignedMember.color} sx={{ width: 30, height: 30 }} />
            : <GroupRounded aria-label="Alle" />}
        </Stack>
      ))}
    </Stack>
  );
}
