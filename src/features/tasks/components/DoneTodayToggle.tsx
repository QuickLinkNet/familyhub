import { CheckCircleRounded, KeyboardArrowDownRounded } from '@mui/icons-material';
import { Box, Button, Stack, Typography } from '@mui/material';
import type { Task } from '../types/task';
import { TaskRow } from './TaskRow';
import type { AuthRole } from '../../auth/types/auth';

interface DoneTodayToggleProps { tasks: Task[]; open: boolean; onToggle: () => void; userId: string | null; userRole: AuthRole | null; canManage: boolean; onOpen: (task: Task) => void; onEdit: (task: Task) => void; }
export function DoneTodayToggle({ tasks, open, onToggle, ...rowProps }: DoneTodayToggleProps) {
  return <Stack className="fh-done-toggle" component="section" gap={1}><Button onClick={onToggle} endIcon={<KeyboardArrowDownRounded className={open ? 'is-open' : ''} />} startIcon={<CheckCircleRounded />}><Typography component="span">Heute erledigt <small>{tasks.length}</small></Typography></Button>{open && <Stack role="list" aria-label="Heute erledigte Aufgaben" gap={1}>{tasks.map(task => <Box key={task.id} role="listitem" className="fh-task-list-item"><TaskRow task={task} {...rowProps} /></Box>)}</Stack>}</Stack>;
}
