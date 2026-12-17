import { LockOutlined, WarningAmberRounded } from '@mui/icons-material';
import { Button, Link, TextField } from '@mui/material';
import { useState } from 'react';
import { ColorPicker } from '../../../components/molecules/ColorPicker';
import { FormField } from '../../../components/molecules/FormField';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { memberColors } from '../../../theme/memberPalette';
import { paletteAccent } from '../../../theme/paletteAccent';
import { errorMessage } from '../../../utils/errorMessage';
import { useCreateCalendarSource, useUpdateCalendarSource } from '../hooks/useCalendarSources';
import type { CalendarSource } from '../types/calendarSource';

interface CalendarLinkFormProps {
  source: CalendarSource | null;
  /** Vorschlag für einen neuen Kalender. */
  freeColor: string;
  onClose: () => void;
  onSaved: (name: string) => void;
  onRemove: () => void;
}

/** Einen fremden Kalender über seine geheime Adresse anbinden oder ändern. */
export function CalendarLinkForm({ source, freeColor, onClose, onSaved, onRemove }: CalendarLinkFormProps) {
  const [name, setName] = useState(source?.name ?? '');
  const [url, setUrl] = useState('');
  const [color, setColor] = useState(source?.color ?? freeColor);
  const create = useCreateCalendarSource();
  const update = useUpdateCalendarSource();
  const pending = create.isPending || update.isPending;
  const failure = create.error ?? update.error;
  const address = url.trim();
  const complete = name.trim() !== '' && (source !== null || address !== '');
  const submit = () => {
    if (!complete || pending) return;
    const input = { name: name.trim(), color, isActive: source?.isActive ?? true, ...(address && { url: address }) };
    const done = { onSuccess: () => onSaved(input.name) };
    if (source) update.mutate({ id: source.id, input }, done);
    else create.mutate(input, done);
  };
  return (
    <ResponsiveDialog
      open
      width={560}
      eyebrow="Kalender-Links"
      title={source ? 'Kalender bearbeiten' : 'Kalender hinzufügen'}
      error={failure ? errorMessage(failure, 'Der Kalender konnte nicht gespeichert werden.') : null}
      onClose={pending ? () => undefined : onClose}
      onSubmit={submit}
      actions={<>
        {source && <Button className="is-start" color="error" disabled={pending} onClick={onRemove}>Entfernen</Button>}
        <Button className="fh-only-wide" disabled={pending} onClick={onClose}>Abbrechen</Button>
        <Button type="submit" variant="contained" disabled={!complete || pending}>{pending ? (address ? 'Prüft Verbindung …' : 'Speichert …') : source ? (address ? 'Prüfen und speichern' : 'Speichern') : 'Prüfen und verbinden'}</Button>
      </>}
    >
      <FormField label="Name" htmlFor="link-name"><TextField id="link-name" fullWidth autoFocus placeholder="z. B. Sportverein" value={name} onChange={event => setName(event.target.value)} slotProps={{ htmlInput: { maxLength: 80 } }} /></FormField>
      <FormField label={source ? 'Neue geheime Adresse' : 'Geheime Adresse (iCal)'} optional={source !== null} htmlFor="link-url">
        <TextField id="link-url" fullWidth type="url" autoComplete="off" placeholder="https://…/basic.ics" value={url} onChange={event => setUrl(event.target.value)} helperText={source ? 'Leer lassen, um die Adresse zu behalten.' : undefined} />
      </FormField>
      <p className="fh-dialog-text is-small">Bei Google am Computer: Einstellungen, Kalender wählen, „Geheime Adresse im iCal-Format“ kopieren. <Link href="https://support.google.com/calendar/answer/37648?hl=de" target="_blank" rel="noreferrer">Anleitung von Google</Link></p>
      {address.includes('/public/basic.ics') && <p className="fh-form-hint is-warning"><WarningAmberRounded aria-hidden="true" /> Das ist die öffentliche Adresse. Sie geht nur bei öffentlich freigegebenen Kalendern. Besser ist die geheime direkt darunter.</p>}
      <FormField label={`Farbe · ${paletteAccent(color).label}`}><ColorPicker label="Farbe" colors={memberColors} value={color} onChange={setColor} /></FormField>
      <p className="fh-form-hint"><LockOutlined aria-hidden="true" /> Die Adresse wird verschlüsselt gespeichert.</p>
    </ResponsiveDialog>
  );
}
