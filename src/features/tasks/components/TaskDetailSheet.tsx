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
import { useState } from 'react';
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
  const remove = useDeleteTask();
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const deferredDelete = useDeferredComplete({
    delayMs: 5000,
    commit: async () => {
      if (!task) return;
      await remove.mutateAsync(task.id);
      onDelete(task);
      onClose();
    },
    onError: cause => setDeleteError(cause instanceof ApiError ? cause.message : 'Die Aufgabe konnte nicht gelöscht werden.'),
  });
  if (!task) return null;

  const allowed = userRole !== 'CHILD' || task.assignedMember?.id === userId;
  const content = (
    <Stack spacing={1.5} className="fh-task-detail-content">
      <Typography className="fh-form-title">{task.title}</Typography>
      {deleteError && <Typography className="fh-task-error" role="alert">{deleteError}</Typography>}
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
          <Button startIcon={<DeleteOutlineRounded />} color="error" disabled={deferredDelete.pending} onClick={() => { setDeleteError(null); deferredDelete.schedule(); }}>
            {deferredDelete.pending ? `Löschen in ${deferredDelete.seconds}s` : 'Löschen'}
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

  const undo = deferredDelete.pending && <UndoToast message={`„${task.title}“ gelöscht`} seconds={deferredDelete.seconds} onUndo={deferredDelete.undo} onPauseChange={deferredDelete.setPaused} />;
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
        {undo}
      </Drawer>
    );
  }

  return (
    <Dialog open fullWidth maxWidth="sm" onClose={onClose} PaperProps={{ className: 'fh-task-detail-sheet' }}>
      {title}
      <DialogContent>{content}</DialogContent>
      {actions}
      {undo}
    </Dialog>
  );
}
