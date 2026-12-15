import type { ReactNode } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import type { AuthRole } from '../../auth/types/auth';
import type { Task } from '../types/task';
import { TaskRow } from './TaskRow';

interface TaskSectionProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  tasks: Task[];
  userId: string | null;
  userRole: AuthRole | null;
  canManage: boolean;
  onOpen: (task: Task) => void;
  onEdit: (task: Task) => void;
}

export function TaskSection({ title, description, icon, tasks, userId, userRole, canManage, onOpen, onEdit }: TaskSectionProps) {
  if (tasks.length === 0) return null;
  return (
    <Stack className="fh-task-section" component="section" spacing={1.25}>
      <Stack direction="row" alignItems="center" gap={1}>
        {icon}
        <Box className="fh-task-section-heading">
          <Typography component="h2">{title} <small>{tasks.length}</small></Typography>
          {description && <Typography variant="body2" color="text.secondary">{description}</Typography>}
        </Box>
      </Stack>
      <Box className="fh-task-row-grid">{tasks.slice(0, 8).map(task => <TaskRow key={task.id} task={task} userId={userId} userRole={userRole} canManage={canManage} onOpen={onOpen} onEdit={onEdit} />)}</Box>
      {tasks.length > 8 && <Typography className="fh-task-more">Alle {tasks.length} Aufgaben anzeigen</Typography>}
    </Stack>
  );
}
