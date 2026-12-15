import {
  AccessTimeRounded,
  CloseRounded,
  DeleteOutlineRounded,
  EditRounded,
  LockRounded,
  StarRounded,
} from '@mui/icons-material';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Drawer,
  IconButton,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import type { AuthRole } from '../../auth/types/auth';
import type { Task } from '../types/task';
import { formatDueDate } from '../utils/taskPresentation';

interface TaskDetailSheetProps {
  task: Task | null;
  canManage: boolean;
  userId: string | null;
  userRole: AuthRole | null;
  onClose: () => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskDetailSheet({
  task,
  canManage,
  userId,
  userRole,
  onClose,
  onEdit,
  onDelete,
}: TaskDetailSheetProps) {
  const mobile = useMediaQuery(useTheme().breakpoints.down('sm'));
  if (!task) return null;

  const allowed = userRole !== 'CHILD' || task.assignedMember?.id === userId;
  const content = (
    <Stack spacing={1.5} className="fh-task-detail-content">
      <Typography className="fh-form-title">{task.title}</Typography>
      {task.description && <Typography color="text.secondary">{task.description}</Typography>}
      <Typography>
        <AccessTimeRounded />
        {task.dueDate ? ` Fällig ${formatDueDate(task.dueDate)}` : ' Ohne Fälligkeit'}
      </Typography>
      {task.assignedMember && (
        <Typography>
          {task.assignedMember.name}
          {task.rewardPoints > 0 && <><StarRounded /> {task.rewardPoints} Sterne</>}
        </Typography>
      )}
      {!allowed && (
        <Typography className="fh-task-lock-text">
          <LockRounded /> Nur {task.assignedMember?.name} kann sie abhaken.
        </Typography>
      )}
    </Stack>
  );
  const actions = (
    <DialogActions>
      {canManage && task.status === 'OPEN' && (
        <>
          <Button startIcon={<DeleteOutlineRounded />} color="error" onClick={() => onDelete(task)}>
            Löschen
          </Button>
          <Button startIcon={<EditRounded />} onClick={() => onEdit(task)}>Bearbeiten</Button>
        </>
      )}
      <Button variant="contained" onClick={onClose}>Schließen</Button>
    </DialogActions>
  );
  const title = (
    <DialogTitle>
      <Typography className="fh-form-eyebrow">Aufgabe</Typography>
      <IconButton aria-label="Schließen" onClick={onClose}><CloseRounded /></IconButton>
    </DialogTitle>
  );

  if (mobile) {
    return (
      <Drawer
        anchor="bottom"
        open
        onClose={onClose}
        className="fh-task-detail-drawer"
        PaperProps={{ className: 'fh-task-detail-sheet', role: 'dialog', 'aria-label': task.title }}
      >
        {title}
        <DialogContent>{content}</DialogContent>
        {actions}
      </Drawer>
    );
  }

  return (
    <Dialog open fullWidth maxWidth="sm" onClose={onClose} PaperProps={{ className: 'fh-task-detail-sheet' }}>
      {title}
      <DialogContent>{content}</DialogContent>
      {actions}
    </Dialog>
  );
}
