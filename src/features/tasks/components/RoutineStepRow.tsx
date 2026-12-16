import { CheckRounded, LockRounded } from '@mui/icons-material';
import { Alert, Box, Stack, Typography } from '@mui/material';
import { useState } from 'react';
import { CheckControl } from '../../../components/atoms/CheckControl';
import { resolveMemberColor } from '../../../theme/memberPalette';
import { ApiError } from '../../../services/apiClient';
import type { AuthRole } from '../../auth/types/auth';
import { useCompleteRoutineStep } from '../../routines/hooks/useRoutines';
import type { RoutineRunStep } from '../../routines/types/routine';
import { useDeferredComplete } from '../hooks/useDeferredComplete';
import { UndoToast } from '../../../components/molecules/UndoToast';

interface RoutineStepRowProps { runId: string; step: RoutineRunStep; member: { id: string; name: string; color: string }; userId: string | null; userRole: AuthRole | null; }

export function RoutineStepRow({ runId, step, member, userId, userRole }: RoutineStepRowProps) {
  const complete = useCompleteRoutineStep();
  const [actionError, setActionError] = useState<string | null>(null);
  const allowed = userRole !== 'CHILD' || member.id === userId;
  const commit = () => complete.mutateAsync({ runId, stepId: step.id });
  const deferred = useDeferredComplete({ delayMs: 4000, commit, onError: error => setActionError(error instanceof ApiError ? error.message : 'Der Schritt konnte nicht gespeichert werden.') });
  const optimisticDone = step.status === 'COMPLETED' || deferred.pending;
  if (!allowed) return <Stack className={`fh-routine-step is-locked${step.status === 'COMPLETED' ? ' is-done' : ''}`} direction="row" alignItems="center" gap={1.2}><Box className="fh-task-foreign-mark">{step.status === 'COMPLETED' ? <CheckRounded /> : <LockRounded />}</Box><Typography>{step.title}</Typography></Stack>;
  return <>
    <Stack className={`fh-routine-step${optimisticDone ? ' is-done' : ''}`} direction="row" alignItems="center" gap={1.2}>
      <CheckControl checked={optimisticDone} disabled={step.status === 'COMPLETED' || complete.isPending} label={`${step.title} abhaken`} color={resolveMemberColor(member)} onChange={() => deferred.schedule()} />
      <Typography>{step.title}</Typography>
      {deferred.pending && <Typography className="fh-task-saving">{deferred.seconds}</Typography>}
    </Stack>
    {deferred.pending && <UndoToast message={`„${step.title}“ abgehakt`} seconds={deferred.seconds} onUndo={deferred.undo} onPauseChange={deferred.setPaused} />}
    {(complete.isError || actionError) && <Alert severity="error" className="fh-task-inline-error">{actionError ?? (complete.error instanceof ApiError ? complete.error.message : 'Der Schritt konnte nicht gespeichert werden.')}</Alert>}
  </>;
}
