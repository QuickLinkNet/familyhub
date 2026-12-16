import {
  AccessTimeRounded,
  GroupRounded,
  HourglassTopRounded,
  RepeatRounded,
  StarRounded,
  WarningAmberRounded,
} from '@mui/icons-material';
import { Box, Typography } from '@mui/material';
import { useState } from 'react';
import { CheckControl } from '../../../components/atoms/CheckControl';
import { MetaChip } from '../../../components/atoms/MetaChip';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { EntryRow } from '../../../components/molecules/EntryRow';
import { UndoToast } from '../../../components/molecules/UndoToast';
import { overdueSince } from '../../../utils/dates';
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
      <EntryRow
        title={task.title}
        note={task.description}
        tone={pendingVerification ? 'waiting' : task.priority === 'HIGH' ? 'important' : undefined}
        done={done}
        describedBy={!allowed ? lockId : undefined}
        onOpen={() => onOpen(task)}
        onEdit={canManage && task.status === 'OPEN' ? () => onEdit(task) : undefined}
        onDelete={canManage && task.status === 'OPEN' ? scheduleDelete : undefined}
        leading={pendingVerification ? (
          <Box className="fh-task-status-icon"><HourglassTopRounded /></Box>
        ) : !allowed ? (
          <MemberAvatar name={task.assignedMember?.name ?? '?'} color={task.assignedMember?.color} sx={{ width: 32, height: 32 }} />
        ) : (
          <CheckControl
            checked={done}
            disabled={done || complete.isPending}
            label={`${task.title} erledigen`}
            onChange={() => deferredComplete.schedule()}
          />
        )}
        chips={<>
          {overdue && task.dueDate && <MetaChip tone="overdue" icon={<AccessTimeRounded />}>{overdueSince(task.dueDate)}</MetaChip>}
          {task.priority === 'HIGH' && <MetaChip tone="important" icon={<WarningAmberRounded />}>Wichtig</MetaChip>}
          {task.repeatDays.length > 0 && <MetaChip icon={<RepeatRounded />}>{repeatLabel(task.repeatDays)}</MetaChip>}
          {task.rewardPoints > 0 && <MetaChip tone="stars" icon={<StarRounded />}>{task.rewardPoints}</MetaChip>}
          {pendingVerification && <MetaChip tone="waiting">Wartet auf Eltern</MetaChip>}
        </>}
        person={task.assignedMember ? <>
          <MemberAvatar name={task.assignedMember.name ?? '?'} color={task.assignedMember.color} />
          <span>{task.assignedMember.name}</span>
        </> : <><GroupRounded aria-label="Alle" /><span>Alle</span></>}
      />
      {!allowed && <span id={lockId} className="fh-visually-hidden">Nur {task.assignedMember?.name ?? 'die zugeordnete Person'} kann diese Aufgabe abhaken.</span>}

      {deferredComplete.pending && (
        <UndoToast
          message={`„${task.title}“ erledigt`}
          seconds={deferredComplete.seconds}
          onUndo={deferredComplete.undo}
          onPauseChange={deferredComplete.setPaused}
        />
      )}
      {(remove.isError || actionError) && (
        <Typography className="fh-task-error" role="alert">
          {actionError ?? (remove.error instanceof ApiError ? remove.error.message : 'Die Aufgabe konnte nicht gelöscht werden.')}
        </Typography>
      )}
    </>
  );
}
