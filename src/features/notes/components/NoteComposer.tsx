import { CloseRounded, PushPinOutlined } from '@mui/icons-material';
import { Alert, Box, Button, FormControlLabel, IconButton, Stack, Switch, TextField, Typography } from '@mui/material';
import { useEffect, useState, type FormEvent } from 'react';
import { ApiError } from '../../../services/apiClient';
import { useAuthSession } from '../../auth/hooks/useAuth';
import { noteColors, noteIcons } from '../constants/noteOptions';
import { useCreateFamilyNote, useUpdateFamilyNote } from '../hooks/useFamilyNotes';
import type { FamilyNote, FamilyNoteInput } from '../types/familyNote';
import { NoteColorPicker, NoteKindPicker, VisibilityPicker, type NoteVisibility } from './NoteComposerControls';
import { formatNoteTime } from '../utils/notePresentation';
import { StickyNote } from './StickyNote';

const emptyNote: FamilyNoteInput = {
  title: '', body: '', icon: noteIcons[0], color: noteColors[0], isImportant: false, expiresOn: null
};

interface NoteComposerProps {
  note: FamilyNote | null;
  defaultTitle?: string;
  defaultIcon?: string;
  onClose: () => void;
  onRequestDelete?: (note: FamilyNote) => void;
}

export function NoteComposer({ note, defaultTitle, defaultIcon, onClose, onRequestDelete }: NoteComposerProps) {
  const create = useCreateFamilyNote();
  const update = useUpdateFamilyNote();
  const session = useAuthSession();
  const [form, setForm] = useState<FamilyNoteInput>(emptyNote);
  const [error, setError] = useState<string | null>(null);
  const [visibility, setVisibility] = useState<NoteVisibility>('always');

  useEffect(() => {
    if (note) {
      setForm({ title: note.title, body: note.body, icon: note.icon, color: note.color, isImportant: note.isImportant, expiresOn: note.expiresOn });
      setVisibility(note.expiresOn ? 'date' : 'always');
    } else {
      setForm({ ...emptyNote, title: defaultTitle ?? '', icon: defaultIcon ?? emptyNote.icon });
      setVisibility('always');
    }
    setError(null);
  }, [note, defaultTitle, defaultIcon]);

  const setField = <K extends keyof FamilyNoteInput>(field: K, value: FamilyNoteInput[K]) => {
    setForm(current => ({ ...current, [field]: value }));
  };
  const setVisibilityValue = (value: string) => {
    if (value === 'always') {
      setVisibility('always');
      setField('expiresOn', null);
      return;
    }
    if (value === 'date') {
      setVisibility('date');
      return;
    }
    const date = new Date();
    if (value === 'tomorrow') date.setDate(date.getDate() + 1);
    if (value === 'sunday') date.setDate(date.getDate() + ((7 - date.getDay()) % 7 || 7));
    setVisibility(value as Exclude<NoteVisibility, 'always' | 'date'>);
    setField('expiresOn', date.toISOString().slice(0, 10));
  };
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    try {
      if (note) await update.mutateAsync({ id: note.id, note: form });
      else await create.mutateAsync(form);
      onClose();
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Der Pinnwand-Zettel konnte nicht gespeichert werden.');
    }
  };

  const pending = create.isPending || update.isPending;
  const user = session.data?.user;
  const preview: FamilyNote = {
    id: note?.id ?? 'preview', title: form.title || 'Neuer Zettel', body: form.body || 'Was sollen alle wissen?', icon: form.icon,
    color: form.color, isImportant: form.isImportant, expiresOn: form.expiresOn,
    createdBy: note?.createdBy ?? { id: user?.id ?? 'preview', name: user?.name ?? 'Familie', color: user?.color ?? '' },
    createdAt: note?.createdAt ?? new Date().toISOString(), updatedAt: note?.updatedAt ?? new Date().toISOString()
  };

  return (
    <Box component="form" className="fh-note-composer" onSubmit={submit}>
      <Stack className="fh-note-composer-heading" direction="row" alignItems="flex-start" justifyContent="space-between" gap={2}>
        <Box>
          <Typography className="fh-notes-eyebrow">{note ? `Von ${note.createdBy.name} · ${formatNoteTime(note.createdAt)}` : 'Sehen alle in der Familie'}</Typography>
          <Typography variant="h3">{note ? 'Zettel bearbeiten' : 'Neuer Zettel'}</Typography>
        </Box>
        <IconButton aria-label="Composer schließen" onClick={onClose} disabled={pending}><CloseRounded /></IconButton>
      </Stack>
      {error && <Alert severity="error">{error}</Alert>}
      <StickyNote
        note={preview}
        variant="flat"
        titleInput={(
          <TextField
            id="note-composer-title"
            className="fh-note-live-title"
            required
            aria-label="Titel"
            autoFocus
            placeholder="Neuer Zettel"
            value={form.title}
            onChange={event => setField('title', event.target.value)}
            inputProps={{ maxLength: 80 }}
            helperText={`${form.title.length}/80`}
            variant="standard"
            InputProps={{ disableUnderline: true }}
          />
        )}
        bodyInput={(
          <TextField
            className="fh-note-live-body"
            required
            aria-label="Nachricht"
            placeholder="Was sollen alle wissen?"
            value={form.body}
            onChange={event => setField('body', event.target.value)}
            multiline
            minRows={3}
            inputProps={{ maxLength: 800 }}
            helperText={`${form.body.length}/800`}
            variant="standard"
            InputProps={{ disableUnderline: true }}
          />
        )}
      />
      <Stack spacing={2.25} className="fh-note-composer-fields">
        <NoteKindPicker value={form.icon} onChange={icon => setField('icon', icon)} />
        <NoteColorPicker value={form.color} onChange={color => setField('color', color)} />
        <FormControlLabel
          control={<Switch checked={form.isImportant} onChange={event => setField('isImportant', event.target.checked)} />}
          className="fh-note-important-row"
          labelPlacement="start"
          label={(
            <Stack direction="row" alignItems="center" gap={1.25}>
              <PushPinOutlined fontSize="small" />
              <span><strong>Wichtig</strong><small>Ganz oben anpinnen</small></span>
            </Stack>
          )}
        />
        <VisibilityPicker value={visibility} expiresOn={form.expiresOn} onChange={setVisibilityValue} onDateChange={date => setField('expiresOn', date)} />
      </Stack>
      <Stack className="fh-note-composer-actions" direction="row" justifyContent="space-between" gap={1}>
        {note && onRequestDelete ? <Button color="error" type="button" onClick={() => onRequestDelete(note)} disabled={pending}>Abnehmen</Button> : <span />}
        <Stack direction="row" gap={1}>
          <Button type="button" onClick={onClose} disabled={pending}>Abbrechen</Button>
          <Button type="submit" variant="contained" startIcon={<PushPinOutlined />} disabled={pending || form.title.trim().length < 2 || form.body.trim().length < 2}>
            {pending ? 'Wird angepinnt …' : note ? 'Speichern' : 'Anpinnen'}
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
}
