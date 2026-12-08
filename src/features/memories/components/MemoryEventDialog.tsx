import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField } from '@mui/material';
import { useEffect, useState } from 'react';
import type { MemoryEvent, MemoryEventInput } from '../types/memory';

interface MemoryEventDialogProps { open: boolean; event?: MemoryEvent | null; pending?: boolean; onClose: () => void; onSubmit: (input: MemoryEventInput) => void; }
const today = new Date().toISOString().slice(0, 10);

export function MemoryEventDialog({ open, event, pending = false, onClose, onSubmit }: MemoryEventDialogProps) {
  const [form, setForm] = useState<MemoryEventInput>({ title: '', description: '', eventDate: today });
  useEffect(() => { setForm({ title: event?.title ?? '', description: event?.description ?? '', eventDate: event?.eventDate ?? today }); }, [event, open]);
  const update = (key: keyof MemoryEventInput, value: string) => setForm(current => ({ ...current, [key]: value }));
  return (
    <Dialog open={open} onClose={pending ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>{event ? 'Event bearbeiten' : 'Erinnerungs-Event anlegen'}</DialogTitle>
      <DialogContent>
        <Stack spacing={2.25} mt={1}>
          <TextField autoFocus label="Titel" value={form.title} onChange={input => update('title', input.target.value)} required inputProps={{ maxLength: 80 }} />
          <TextField label="Datum" type="date" value={form.eventDate} onChange={input => update('eventDate', input.target.value)} required InputLabelProps={{ shrink: true }} />
          <TextField label="Kurzbeschreibung" value={form.description} onChange={input => update('description', input.target.value)} multiline minRows={3} inputProps={{ maxLength: 500 }} helperText="Optional – zum Beispiel Ort oder Anlass." />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} disabled={pending}>Abbrechen</Button>
        <Button variant="contained" onClick={() => onSubmit(form)} disabled={pending || form.title.trim().length < 2 || !form.eventDate}>{event ? 'Speichern' : 'Event anlegen'}</Button>
      </DialogActions>
    </Dialog>
  );
}
