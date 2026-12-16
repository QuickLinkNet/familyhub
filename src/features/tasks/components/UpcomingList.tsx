import { CalendarMonthRounded } from '@mui/icons-material';
import { PanelCard } from '../../../components/molecules/PanelCard';
import { UpcomingRow } from '../../../components/molecules/UpcomingRow';
import { localDate } from '../../../utils/dates';
import type { Task } from '../types/task';

export function UpcomingList({ tasks }: { tasks: Task[] }) {
  if (!tasks.length) return null;
  return (
    <PanelCard title="Demnächst" icon={<CalendarMonthRounded />}>
      {tasks.slice(0, 4).map(task => <UpcomingRow key={task.id} date={task.dueDate ?? localDate()} title={task.title} person={task.assignedMember} />)}
    </PanelCard>
  );
}
