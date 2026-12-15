import { CelebrationRounded, GrassRounded, LockRounded } from '@mui/icons-material';
import { Button, Stack, Typography } from '@mui/material';

interface TasksEmptyStateProps { canManage: boolean; allDone?: boolean; onTask: () => void; onRoutine: () => void; }

export function TasksEmptyState({ canManage, allDone = false, onTask, onRoutine }: TasksEmptyStateProps) {
  return <Stack className="fh-tasks-empty-state" alignItems="center" justifyContent="center" gap={1.2} role="status">
    {allDone ? <CelebrationRounded className="fh-tasks-empty-icon" /> : canManage ? <GrassRounded className="fh-tasks-empty-icon" /> : <LockRounded className="fh-tasks-empty-icon" />}
    <Typography component="h2">{allDone ? 'Alles erledigt – stark!' : 'Der Tag kann starten.'}</Typography>
    <Typography color="text.secondary" align="center">{allDone ? 'Für heute ist nichts mehr offen.' : canManage ? 'Lege eine Aufgabe oder die erste Familienroutine an.' : 'Aktuell sind keine Aufgaben für die Familie offen.'}</Typography>
    {!allDone && canManage && <Stack direction="row" gap={1}><Button variant="contained" onClick={onTask}>Aufgabe</Button><Button variant="outlined" onClick={onRoutine}>Erste Routine anlegen</Button></Stack>}
    {!allDone && !canManage && <Typography className="fh-tasks-lock-hint"><LockRounded fontSize="small" /> Aufgaben und Routinen legen Eltern an.</Typography>}
  </Stack>;
}
