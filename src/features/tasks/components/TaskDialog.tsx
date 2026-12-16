import { useEffect, useState, type FormEvent } from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Drawer,
  FormControlLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { UndoToast } from '../../../components/molecules/UndoToast';
import { ApiError } from '../../../services/apiClient';
import { useFamilyMembers } from '../../family/hooks/useFamilyMembers';
import { useDeferredComplete } from '../hooks/useDeferredComplete';
import { useCreateTask, useDeleteTask, useUpdateTask } from '../hooks/useTasks';
import type { CreateTaskInput, Task, TaskPriority } from '../types/task';

const priorities: { value: TaskPriority; label: string }[] = [
  { value: 'LOW', label: 'Niedrig' },
  { value: 'MEDIUM', label: 'Normal' },
  { value: 'HIGH', label: 'Wichtig' },
];
const points = [0, 1, 2, 3, 5, 10, 15, 20];
const emptyTask = (): CreateTaskInput => ({ title: '', description: '', assignedMemberId: null, dueDate: null, priority: 'MEDIUM', requiresVerification: false, rewardPoints: 0 });
const taskForm = (task: Task | null): CreateTaskInput => task ? ({ title: task.title, description: task.description ?? '', assignedMemberId: task.assignedMember?.id ?? null, dueDate: task.dueDate, priority: task.priority, requiresVerification: task.requiresVerification, rewardPoints: task.rewardPoints, routinePeriod: task.routinePeriod, repeatDays: task.repeatDays }) : emptyTask();

interface TaskDialogProps { open: boolean; task?: Task | null; onClose: () => void; }

export function TaskDialog({ open, task = null, onClose }: TaskDialogProps) {
  const mobile = useMediaQuery(useTheme().breakpoints.down('sm'));
  const members = useFamilyMembers();
  const create = useCreateTask();
  const updateTask = useUpdateTask();
  const removeTask = useDeleteTask();
  const [form, setForm] = useState<CreateTaskInput>(() => taskForm(task));
  const [error, setError] = useState<string | null>(null);
  const [deletePending, setDeletePending] = useState(false);
  const pending = create.isPending || updateTask.isPending || removeTask.isPending;

  useEffect(() => {
    if (!open) return;
    setForm(taskForm(task));
    setError(null);
    setDeletePending(false);
  }, [open, task]);

  const deferredDelete = useDeferredComplete({
    delayMs: 5000,
    commit: async () => {
      if (!task) return;
      await removeTask.mutateAsync(task.id);
      onClose();
    },
    onError: cause => {
      setDeletePending(false);
      setError(cause instanceof ApiError ? cause.message : 'Die Aufgabe konnte nicht gelöscht werden.');
    },
  });
  const update = <K extends keyof CreateTaskInput>(key: K, value: CreateTaskInput[K]) => setForm(current => ({ ...current, [key]: value }));
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    try {
      if (task) await updateTask.mutateAsync({ id: task.id, input: form });
      else await create.mutateAsync(form);
      onClose();
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Die Aufgabe konnte nicht gespeichert werden.');
    }
  };
  const close = () => { if (!pending && !deletePending) onClose(); };
  const deleteCurrent = () => { if (task && !deletePending) { setDeletePending(true); deferredDelete.schedule(); } };
  const title = (
    <DialogTitle>
      <Typography className="fh-form-eyebrow">{task ? 'Aufgabe bearbeiten' : 'Für alle in der Familie'}</Typography>
      <Typography className="fh-form-title">{task ? task.title : 'Neue Aufgabe'}</Typography>
    </DialogTitle>
  );
  const content = (
    <DialogContent>
      <Stack spacing={2}>
        {error && <Alert severity="error" role="alert">{error}</Alert>}
        <TextField autoFocus required label="Was ist zu tun?" value={form.title} onChange={event => update('title', event.target.value)} inputProps={{ maxLength: 140 }} helperText={`${form.title.length}/140`} />
        {(!mobile || task) && <TextField label="Beschreibung (optional)" value={form.description ?? ''} onChange={event => update('description', event.target.value)} multiline minRows={2} inputProps={{ maxLength: 2000 }} helperText={`${(form.description ?? '').length}/2000`} />}
        <Box>
          <Typography className="fh-form-label">Für wen?</Typography>
          <Stack className="fh-member-picker" direction="row" flexWrap="wrap" gap={0.75}>
            <Button variant={!form.assignedMemberId ? 'contained' : 'outlined'} onClick={() => update('assignedMemberId', null)}>Niemand</Button>
            {members.data?.filter(member => member.isActive).map(member => <Button key={member.id} variant={form.assignedMemberId === member.id ? 'contained' : 'outlined'} startIcon={<MemberAvatar name={member.name} color={member.color} sx={{ width: 24, height: 24 }} />} onClick={() => update('assignedMemberId', member.id)}>{member.name}</Button>)}
          </Stack>
        </Box>
        <Stack direction={{ xs: 'column', sm: 'row' }} gap={1.5}>
          <TextField fullWidth label="Fällig am" type="date" value={form.dueDate ?? ''} onChange={event => update('dueDate', event.target.value || null)} slotProps={{ inputLabel: { shrink: true } }} />
          <Select fullWidth value={form.priority} onChange={event => update('priority', event.target.value as TaskPriority)}>{priorities.map(priority => <MenuItem key={priority.value} value={priority.value}>{priority.label}</MenuItem>)}</Select>
        </Stack>
        <Select fullWidth value={form.rewardPoints} onChange={event => update('rewardPoints', Number(event.target.value))}>{points.map(value => <MenuItem key={value} value={value}>{value ? `+${value} ${value === 1 ? 'Stern' : 'Sterne'}` : 'Keine Sterne'}</MenuItem>)}</Select>
        {form.rewardPoints > 0 && !form.assignedMemberId && <Alert severity="info">Wähle eine Person aus, damit die Sterne gutgeschrieben werden können.</Alert>}
        <FormControlLabel control={<Checkbox checked={form.requiresVerification} onChange={event => update('requiresVerification', event.target.checked)} />} label="Erledigung muss von Eltern bestätigt werden" />
      </Stack>
    </DialogContent>
  );
  const actions = (
    <DialogActions>
      {task && <Button color="error" disabled={pending || deletePending} onClick={deleteCurrent}>{deletePending ? `Löschen in ${deferredDelete.seconds}s` : 'Löschen'}</Button>}
      <Button onClick={close} disabled={deletePending}>Abbrechen</Button>
      <Button type="submit" variant="contained" disabled={pending || deletePending || !form.title.trim() || (form.rewardPoints > 0 && !form.assignedMemberId)}>{pending ? 'Wird gespeichert …' : task ? 'Speichern' : 'Hinzufügen'}</Button>
    </DialogActions>
  );
  const undo = deletePending && <UndoToast message={`„${task?.title ?? 'Aufgabe'}“ gelöscht`} seconds={deferredDelete.seconds} onUndo={() => { deferredDelete.undo(); setDeletePending(false); }} onPauseChange={deferredDelete.setPaused} />;

  if (mobile) return <Drawer anchor="bottom" open={open} onClose={close} className="fh-task-dialog-drawer" PaperProps={{ component: 'form', onSubmit: submit, className: 'fh-task-dialog fh-task-sheet' }}>{title}{content}{actions}{undo}</Drawer>;
  return <Dialog open={open} onClose={close} fullWidth maxWidth="sm" PaperProps={{ component: 'form', onSubmit: submit, className: 'fh-task-dialog' }}>{title}{content}{actions}{undo}</Dialog>;
}
