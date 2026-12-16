import type { ReactNode } from 'react';
import { Box, Button, Stack, Typography } from '@mui/material';
import { useState } from 'react';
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
  const [expanded, setExpanded] = useState(false);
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
      <Box className="fh-task-row-grid" role="list" aria-label={title}>{tasks.slice(0, expanded ? tasks.length : 8).map(task => <Box key={task.id} role="listitem" className="fh-task-list-item"><TaskRow task={task} userId={userId} userRole={userRole} canManage={canManage} onOpen={onOpen} onEdit={onEdit} /></Box>)}</Box>
      {tasks.length > 8 && <Button className="fh-task-more" onClick={() => setExpanded(value => !value)}>{expanded ? 'Weniger anzeigen' : `Alle ${tasks.length} Aufgaben anzeigen`}</Button>}
    </Stack>
  );
}
