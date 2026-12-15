import {
  AccessTimeRounded,
  CheckRounded,
  DeleteOutlineRounded,
  EditRounded,
  GroupRounded,
  HourglassTopRounded,
  RepeatRounded,
  StarRounded,
  WarningAmberRounded,
} from '@mui/icons-material';
import { Box, Checkbox, IconButton, Stack, Typography } from '@mui/material';
import { useState } from 'react';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { UndoToast } from '../../../components/molecules/UndoToast';
import { ApiError } from '../../../services/apiClient';
import type { AuthRole } from '../../auth/types/auth';
import { useCompleteTask, useDeleteTask } from '../hooks/useTasks';
import { useDeferredComplete } from '../hooks/useDeferredComplete';
import type { Task } from '../types/task';
import { localDate } from '../utils/taskDates';
import { repeatLabel } from '../utils/taskPresentation';

interface TaskRowProps {
  task: Task;
  userId: string | null;
  userRole: AuthRole | null;
  canManage: boolean;
  onOpen: (task: Task) => void;
  onEdit: (task: Task) => void;
}

export function TaskRow({ task, userId, userRole, canManage, onOpen, onEdit }: TaskRowProps) {
  const complete = useCompleteTask();
  const remove = useDeleteTask();
  const allowed = userRole !== 'CHILD' || task.assignedMember?.id === userId;
  const [hidden, setHidden] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const deferredComplete = useDeferredComplete({
    delayMs: 5000,
    commit: () => complete.mutateAsync(task.id),
    onError: error => setActionError(error instanceof ApiError
      ? error.message
      : 'Die Aufgabe konnte nicht abgeschlossen werden.'),
  });
  const deferredDelete = useDeferredComplete({
    delayMs: 5000,
    commit: async () => {
      await remove.mutateAsync(task.id);
      setHidden(false);
    },
    onError: error => {
      setHidden(false);
      setActionError(error instanceof ApiError
        ? error.message
        : 'Die Aufgabe konnte nicht gelöscht werden.');
    },
  });

  const done = task.status === 'COMPLETED' || deferredComplete.pending;
  const pendingVerification = task.status === 'PENDING_VERIFICATION';
  const overdue = task.dueDate !== null && task.dueDate < localDate() && !done;
  const lockId = `task-lock-${task.id}`;

  if (hidden) {
    return (
      <UndoToast
        message={`„${task.title}“ gelöscht`}
        seconds={deferredDelete.seconds}
        onUndo={() => {
          deferredDelete.undo();
          setHidden(false);
        }}
        onPauseChange={deferredDelete.setPaused}
      />
    );
  }

  const scheduleDelete = () => {
    setHidden(true);
    deferredDelete.schedule();
  };

  return (
    <>
      <Stack
        className={`fh-task-row${task.priority === 'HIGH' ? ' is-important' : ''}${done ? ' is-done' : ''}${pendingVerification ? ' is-waiting' : ''}`}
        direction="row"
        alignItems="center"
        gap={1.2}
        role="button"
        tabIndex={0}
        aria-describedby={!allowed ? lockId : undefined}
        onClick={event => {
          if ((event.target as HTMLElement).closest('button,input')) return;
          onOpen(task);
        }}
        onKeyDown={event => {
          if ((event.target as HTMLElement).closest('button,input')) return;
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onOpen(task);
          }
          if (event.key === 'Delete' && canManage && task.status === 'OPEN') {
            event.preventDefault();
            scheduleDelete();
          }
        }}
      >
        {pendingVerification ? (
          <Box className="fh-task-status-icon"><HourglassTopRounded /></Box>
        ) : !allowed ? (
          <MemberAvatar name={task.assignedMember?.name ?? '?'} color={task.assignedMember?.color} sx={{ width: 32, height: 32 }} />
        ) : (
          <Checkbox
            className="fh-task-row-check"
            checked={done}
            disabled={done || complete.isPending}
            onChange={() => deferredComplete.schedule()}
            inputProps={{ 'aria-label': `${task.title} erledigen` }}
            icon={<span className="fh-task-checkbox" />}
            checkedIcon={<span className="fh-task-checkbox is-checked"><CheckRounded /></span>}
          />
        )}

        <Box className="fh-task-row-body">
          <Typography className="fh-task-row-title">{task.title}</Typography>
          {task.description && <Typography className="fh-task-row-description">{task.description}</Typography>}
          <Stack className="fh-task-row-chips" direction="row" alignItems="center" gap={0.75} flexWrap="wrap">
            {overdue && <span className="fh-task-chip is-overdue"><AccessTimeRounded /> {overdueLabel(task.dueDate)}</span>}
            {task.priority === 'HIGH' && <span className="fh-task-chip is-important"><WarningAmberRounded /> Wichtig</span>}
            {task.repeatDays.length > 0 && <span className="fh-task-chip"><RepeatRounded /> {repeatLabel(task.repeatDays)}</span>}
            {task.rewardPoints > 0 && <span className="fh-task-chip is-stars"><StarRounded /> {task.rewardPoints}</span>}
            {pendingVerification && <span className="fh-task-chip is-waiting">Wartet auf Eltern</span>}
          </Stack>
        </Box>

        <Stack className="fh-task-row-assignee" alignItems="center" gap={0.25}>
          {task.assignedMember ? (
            <>
              <MemberAvatar name={task.assignedMember.name ?? '?'} color={task.assignedMember.color} sx={{ width: 36, height: 36 }} />
              <Typography>{task.assignedMember.name}</Typography>
            </>
          ) : <><GroupRounded aria-label="Alle" /><Typography>Alle</Typography></>}
        </Stack>

        {canManage && task.status === 'OPEN' && (
          <Stack className="fh-task-row-actions" direction="row">
            <IconButton aria-label={`${task.title} bearbeiten`} onClick={() => onEdit(task)}><EditRounded /></IconButton>
            <IconButton aria-label={`${task.title} löschen`} onClick={scheduleDelete}><DeleteOutlineRounded /></IconButton>
          </Stack>
        )}
      </Stack>
      {!allowed && <span id={lockId} className="fh-visually-hidden">Nur {task.assignedMember?.name ?? 'die zugeordnete Person'} kann diese Aufgabe abhaken.</span>}

      {deferredComplete.pending && (
        <UndoToast
          message={`„${task.title}“ erledigt`}
          seconds={deferredComplete.seconds}
          onUndo={deferredComplete.undo}
          onPauseChange={deferredComplete.setPaused}
        />
      )}
      {complete.isError && <Typography className="fh-task-error" role="alert">{complete.error instanceof ApiError ? complete.error.message : 'Die Aufgabe konnte nicht abgeschlossen werden.'}</Typography>}
      {(remove.isError || actionError) && (
        <Typography className="fh-task-error" role="alert">
          {actionError ?? (remove.error instanceof ApiError ? remove.error.message : 'Die Aufgabe konnte nicht gelöscht werden.')}
        </Typography>
      )}
    </>
  );
}

function overdueLabel(dueDate: string | null) {
  if (!dueDate) return 'Überfällig';
  const today = new Date();
  const due = new Date(`${dueDate}T12:00:00`);
  const todayNoon = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12);
  const days = Math.max(1, Math.round((todayNoon.getTime() - due.getTime()) / 86400000));
  return days === 1 ? 'Seit gestern' : `Seit ${days} Tagen`;
}
