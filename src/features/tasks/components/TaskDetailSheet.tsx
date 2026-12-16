import {
  AccessTimeRounded,
  CloseRounded,
  DeleteOutlineRounded,
  EditRounded,
  LockRounded,
  StarRounded,
} from '@mui/icons-material';
import {
  Alert,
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
import { useRef, useState } from 'react';
import { UndoToast } from '../../../components/molecules/UndoToast';
import { ApiError } from '../../../services/apiClient';
import type { AuthRole } from '../../auth/types/auth';
import { useDeleteTask } from '../hooks/useTasks';
import { useDeferredComplete } from '../hooks/useDeferredComplete';
import type { Task } from '../types/task';
import { formatDueDate } from '../utils/taskPresentation';

interface TaskDetailSheetProps {
  task: Task | null;
  canManage: boolean;
  userId: string | null;
  userRole: AuthRole | null;
  onClose: () => void;
  onEdit: (task: Task) => void;
}

export function TaskDetailSheet({
  task,
  canManage,
  userId,
  userRole,
  onClose,
  onEdit,
}: TaskDetailSheetProps) {
  const mobile = useMediaQuery(useTheme().breakpoints.down('sm'));
  const remove = useDeleteTask();
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const deletedTask = useRef<Task | null>(null);
  const deferredDelete = useDeferredComplete({
    delayMs: 5000,
    commit: async () => {
      if (deletedTask.current) await remove.mutateAsync(deletedTask.current.id);
    },
    onError: cause => setDeleteError(cause instanceof ApiError ? cause.message : 'Die Aufgabe konnte nicht gelöscht werden.'),
  });
  if (!task) {
    if (deferredDelete.pending) {
      return <UndoToast message={`„${deletedTask.current?.title}“ gelöscht`} seconds={deferredDelete.seconds} onUndo={deferredDelete.undo} onPauseChange={deferredDelete.setPaused} />;
    }
    return deleteError ? <Alert severity="error" onClose={() => setDeleteError(null)}>{deleteError}</Alert> : null;
  }

  const scheduleDelete = () => {
    setDeleteError(null);
    deletedTask.current = task;
    deferredDelete.schedule();
    onClose();
  };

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
          <Button startIcon={<DeleteOutlineRounded />} color="error" disabled={deferredDelete.pending} onClick={scheduleDelete}>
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
