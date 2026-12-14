import { CheckRounded } from '@mui/icons-material';
import { Box, Button, Stack, Typography } from '@mui/material';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { UndoToast } from '../../../components/molecules/UndoToast';
import { useVerifyTask } from '../hooks/useTasks';
import { useDeferredComplete } from '../hooks/useDeferredComplete';
import type { Task } from '../types/task';
import { useState } from 'react';

export function VerifyPanel({ tasks }: { tasks: Task[] }) {
  if (!tasks.length) return null;
  return <Stack className="fh-tasks-aside-card fh-verify-panel" component="section" gap={1}><Typography className="fh-aside-title"><CheckRounded /> Bitte bestätigen <small>{tasks.length}</small></Typography>{tasks.map(task => <VerifyRow key={task.id} task={task} />)}</Stack>;
}

function VerifyRow({ task }: { task: Task }) {
  const verify = useVerifyTask(); const [hidden, setHidden] = useState(false);
  const deferred = useDeferredComplete({ delayMs: 5000, commit: () => verify.mutateAsync(task.id), onError: () => setHidden(false) });
  if (hidden) return <UndoToast message={`„${task.title}“ bestätigt`} seconds={deferred.seconds} onUndo={() => { deferred.undo(); setHidden(false); }} />;
  return <><Stack className="fh-verify-row" direction="row" alignItems="center" gap={1}><MemberAvatar name={task.assignedMember?.name ?? '?'} color={task.assignedMember?.color} sx={{ width: 34, height: 34 }} /><Box flex={1} minWidth={0}><Typography fontWeight={800} noWrap>{task.title}</Typography><Typography variant="caption" color="text.secondary">{task.assignedMember?.name ?? 'Familie'} · ★ {task.rewardPoints}</Typography></Box><Button size="small" variant="contained" startIcon={<CheckRounded />} disabled={deferred.pending} onClick={() => { setHidden(true); deferred.schedule(); }}>{deferred.pending ? deferred.seconds : 'Bestätigen'}</Button></Stack>{deferred.pending && <UndoToast message={`„${task.title}“ bestätigt`} seconds={deferred.seconds} onUndo={deferred.undo} />}{verify.isError && <Typography className="fh-task-error" role="alert">Bestätigung konnte nicht gespeichert werden.</Typography>}</>;
}
