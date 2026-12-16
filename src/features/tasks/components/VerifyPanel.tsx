import { CheckRounded } from '@mui/icons-material';
import { Alert, Box, Button, Stack, Typography } from '@mui/material';
import { useState } from 'react';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { UndoToast } from '../../../components/molecules/UndoToast';
import { ApiError } from '../../../services/apiClient';
import { useDeferredComplete } from '../hooks/useDeferredComplete';
import { useVerifyTask } from '../hooks/useTasks';
import type { Task } from '../types/task';

export function VerifyPanel({ tasks }: { tasks: Task[] }) {
  if (!tasks.length) return null;
  return (
    <Stack className="fh-tasks-aside-card fh-verify-panel" component="section" gap={1}>
      <Typography className="fh-aside-title"><CheckRounded /> Bitte bestätigen <small>{tasks.length}</small></Typography>
      {tasks.map(task => <VerifyRow key={task.id} task={task} />)}
    </Stack>
  );
}

function VerifyRow({ task }: { task: Task }) {
  const verify = useVerifyTask();
  const [hidden, setHidden] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const deferred = useDeferredComplete({
    delayMs: 5000,
    commit: () => verify.mutateAsync(task.id),
    onError: cause => {
      setHidden(false);
      setError(cause instanceof ApiError ? cause.message : 'Bestätigung konnte nicht gespeichert werden.');
    },
  });

  if (hidden) {
    return (
      <UndoToast
        message={`„${task.title}“ bestätigt`}
        seconds={deferred.seconds}
        onUndo={() => { deferred.undo(); setHidden(false); }}
        onPauseChange={deferred.setPaused}
      />
    );
  }

  return (
    <>
      <Stack className="fh-verify-row" direction="row" alignItems="center" gap={1}>
        <MemberAvatar name={task.assignedMember?.name ?? '?'} color={task.assignedMember?.color} sx={{ width: 34, height: 34 }} />
        <Box flex={1} minWidth={0}>
          <Typography fontWeight={800} noWrap>{task.title}</Typography>
          <Typography variant="caption" color="text.secondary">{task.assignedMember?.name ?? 'Familie'} · {waitingSince(task.updatedAt)} · ★ {task.rewardPoints}</Typography>
        </Box>
        <Button size="small" variant="contained" startIcon={<CheckRounded />} disabled={deferred.pending} onClick={() => { setError(null); setHidden(true); deferred.schedule(); }}>
          {deferred.pending ? deferred.seconds : 'Bestätigen'}
        </Button>
      </Stack>
      {deferred.pending && <UndoToast message={`„${task.title}“ bestätigt`} seconds={deferred.seconds} onUndo={deferred.undo} onPauseChange={deferred.setPaused} />}
      {(verify.isError || error) && <Alert severity="error" role="alert">{error ?? 'Bestätigung konnte nicht gespeichert werden.'}</Alert>}
    </>
  );
}

function waitingSince(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'wartet';
  return `seit ${new Intl.DateTimeFormat('de-DE', { hour: '2-digit', minute: '2-digit' }).format(date)}`;
}
