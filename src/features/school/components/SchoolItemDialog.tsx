import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Alert, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { ApiError } from '../../../services/apiClient';
import type { FamilyMember } from '../../family/types/familyMember';
import { useCreateSchoolItem, useUpdateSchoolItem } from '../hooks/useSchool';
import type { SchoolItem, SchoolItemInput, SchoolItemType, SchoolLesson } from '../types/school';
import { addDays, localDate, nextLessonDate, shortDate } from '../utils/schoolDates';

const tomorrow = () => localDate(addDays(new Date(), 1));
const blank = (memberId: string, type: SchoolItemType): SchoolItemInput => ({ memberId, itemType: type, subject: '', title: '', description: '', dueDate: tomorrow() });

interface Props {
  open: boolean;
  item: SchoolItem | null;
  type: SchoolItemType;
  members: FamilyMember[];
  lessons: SchoolLesson[];
  memberId: string;
  ownMemberOnly: boolean;
  onClose: () => void;
  onDelete: (item: SchoolItem) => void;
}

export function SchoolItemDialog({ open, item, type, members, lessons, memberId, ownMemberOnly, onClose, onDelete }: Props) {
  const create = useCreateSchoolItem();
  const update = useUpdateSchoolItem();
  const [form, setForm] = useState<SchoolItemInput>(blank(memberId, type));
  const [error, setError] = useState<string | null>(null);
  const subjects = useMemo(() => [...new Set(lessons.map(lesson => lesson.subject))], [lessons]);
  const nextSubjectDate = useMemo(() => {
    const weekdays = lessons.filter(lesson => lesson.subject.localeCompare(form.subject, 'de', { sensitivity: 'base' }) === 0).map(lesson => lesson.weekday);
    return weekdays.length ? localDate(nextLessonDate(new Date(), weekdays)) : tomorrow();
  }, [form.subject, lessons]);

  useEffect(() => {
    if (!open) return;
    setForm(item ? { memberId: item.member.id, itemType: item.itemType, subject: item.subject, title: item.title, description: item.description ?? '', dueDate: item.dueDate } : blank(memberId || members[0]?.id || '', type));
    setError(null);
  }, [open, item, type, memberId, members]);

  const changeSubject = (subject: string) => {
    const weekdays = lessons.filter(lesson => lesson.subject.localeCompare(subject, 'de', { sensitivity: 'base' }) === 0).map(lesson => lesson.weekday);
    setForm(current => ({ ...current, subject, dueDate: !item && current.itemType === 'HOMEWORK' && weekdays.length ? localDate(nextLessonDate(new Date(), weekdays)) : current.dueDate }));
  };
  const changeType = (itemType: SchoolItemType) => setForm(current => ({ ...current, itemType, dueDate: itemType === 'TEST' ? tomorrow() : nextSubjectDate }));
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    try {
      if (item) await update.mutateAsync({ id: item.id, input: form });
      else await create.mutateAsync(form);
      onClose();
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Der Schuleintrag konnte nicht gespeichert werden.');
    }
  };
  const pending = create.isPending || update.isPending;

  return <Dialog open={open} onClose={pending ? undefined : onClose} fullWidth maxWidth="sm" PaperProps={{ className: 'fh-school-dialog', component: 'form', onSubmit: submit }}>
    <DialogTitle><Typography className="fh-school-dialog-eyebrow">{item ? `Eintrag · ${item.member.name}` : `Neu · für ${members.find(member => member.id === form.memberId)?.name ?? ''}`}</Typography>{item ? 'Eintrag bearbeiten' : form.itemType === 'TEST' ? 'Test eintragen' : 'Hausaufgabe eintragen'}</DialogTitle>
    <DialogContent><Stack spacing={2.25} pt={1}>
      {error && <Alert severity="error">{error}</Alert>}
      <ToggleButtonGroup exclusive value={form.itemType} onChange={(_event, value: SchoolItemType | null) => value && changeType(value)} fullWidth aria-label="Art des Schuleintrags"><ToggleButton value="HOMEWORK">Hausaufgabe</ToggleButton><ToggleButton value="TEST">Test / Arbeit</ToggleButton></ToggleButtonGroup>
      <TextField select required disabled={ownMemberOnly} label="Für wen?" value={form.memberId} onChange={event => setForm({ ...form, memberId: event.target.value })}>{members.map(member => <MenuItem key={member.id} value={member.id}>{member.name}</MenuItem>)}</TextField>
      {subjects.length > 0 && <Stack direction="row" flexWrap="wrap" gap={0.75}>{subjects.map(subject => <Chip key={subject} label={subject} variant={form.subject === subject ? 'filled' : 'outlined'} onClick={() => changeSubject(subject)} />)}</Stack>}
      <TextField required autoFocus label="Fach" value={form.subject} onChange={event => changeSubject(event.target.value)} inputProps={{ maxLength: 60 }} />
      <TextField required label={form.itemType === 'TEST' ? 'Thema des Tests' : 'Was ist auf?'} value={form.title} onChange={event => setForm({ ...form, title: event.target.value })} inputProps={{ maxLength: 140 }} />
      <Stack direction="row" flexWrap="wrap" gap={0.75}><Chip label={`Morgen · ${shortDate(tomorrow())}`} onClick={() => setForm({ ...form, dueDate: tomorrow() })} /><Chip label={`Nächste ${form.subject || 'Fach'}-Stunde · ${shortDate(nextSubjectDate)}`} disabled={!form.subject} onClick={() => setForm({ ...form, dueDate: nextSubjectDate })} /></Stack>
      <TextField required type="date" label={form.itemType === 'TEST' ? 'Wann ist der Test?' : 'Bis wann?'} value={form.dueDate} onChange={event => setForm({ ...form, dueDate: event.target.value })} slotProps={{ inputLabel: { shrink: true } }} />
      <TextField label="Notiz (optional)" value={form.description} onChange={event => setForm({ ...form, description: event.target.value })} multiline minRows={2} inputProps={{ maxLength: 1000 }} />
    </Stack></DialogContent>
    <DialogActions sx={{ p: 2.5 }}>{item && <Button color="error" onClick={() => onDelete(item)} disabled={pending} sx={{ mr: 'auto' }}>Löschen</Button>}<Button onClick={onClose} disabled={pending}>Abbrechen</Button><Button variant="contained" type="submit" disabled={pending || !form.memberId || form.subject.trim().length < 2 || form.title.trim().length < 2}>{pending ? 'Wird gespeichert …' : item ? 'Speichern' : 'Eintragen'}</Button></DialogActions>
  </Dialog>;
}
