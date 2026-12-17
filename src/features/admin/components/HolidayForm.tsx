import { InfoOutlined } from '@mui/icons-material';
import { Button, MenuItem, TextField } from '@mui/material';
import { useState } from 'react';
import { FormField } from '../../../components/molecules/FormField';
import { SwitchRow } from '../../../components/molecules/SwitchRow';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { errorMessage } from '../../../utils/errorMessage';
import { useConfigureHolidays, useHolidayPreview } from '../hooks/useHolidays';
import type { HolidayEventPreview, HolidayStatus } from '../types/holiday';
import { nextLabel } from '../utils/holidayText';

interface HolidayFormProps { status: HolidayStatus; now: Date; onClose: () => void; onSaved: () => void; onRemove: () => void }

/** Bundesland und Kalender wählen, mit Vorschau auf den nächsten Termin. */
export function HolidayForm({ status, now, onClose, onSaved, onRemove }: HolidayFormProps) {
  const [input, setInput] = useState({ subdivisionCode: status.subdivisionCode ?? '', publicEnabled: status.publicEnabled, schoolEnabled: status.schoolEnabled });
  const preview = useHolidayPreview(input.subdivisionCode);
  const save = useConfigureHolidays();
  const nothing = !input.publicEnabled && !input.schoolEnabled;
  const ready = input.subdivisionCode !== '' && !nothing && !save.isPending;
  const note = (events?: HolidayEventPreview[]) => {
    if (input.subdivisionCode === '') return 'erst das Bundesland wählen';
    if (preview.isError) return 'Vorschau gerade nicht erreichbar';
    return events ? nextLabel(events, now) : 'wird gesucht …';
  };
  return (
    <ResponsiveDialog
      open
      width={540}
      eyebrow="Ferien"
      title="Wo wohnt ihr?"
      error={save.isError ? errorMessage(save.error, 'Die Ferien konnten nicht gespeichert werden.') : null}
      onClose={save.isPending ? () => undefined : onClose}
      onSubmit={() => { if (ready) save.mutate(input, { onSuccess: onSaved }); }}
      actions={<>
        {status.configured && <Button className="is-start" color="error" disabled={save.isPending} onClick={onRemove}>Entfernen</Button>}
        <Button className="fh-only-wide" disabled={save.isPending} onClick={onClose}>Abbrechen</Button>
        <Button type="submit" variant="contained" disabled={!ready}>{save.isPending ? 'Lädt Termine …' : 'Übernehmen'}</Button>
      </>}
    >
      <FormField label="Bundesland" htmlFor="holiday-region">
        <TextField id="holiday-region" select fullWidth value={input.subdivisionCode} onChange={event => setInput({ ...input, subdivisionCode: event.target.value })} slotProps={{ select: { displayEmpty: true, SelectDisplayProps: { 'aria-label': 'Bundesland' } } }}>
          <MenuItem value="" disabled>Bitte wählen</MenuItem>
          {status.regions.map(region => <MenuItem key={region.code} value={region.code}>{region.name}</MenuItem>)}
        </TextField>
      </FormField>
      <div>
        <SwitchRow title="Schulferien" note={note(preview.data?.school)} checked={input.schoolEnabled} onChange={schoolEnabled => setInput({ ...input, schoolEnabled })} />
        <SwitchRow title="Gesetzliche Feiertage" note={note(preview.data?.public)} checked={input.publicEnabled} onChange={publicEnabled => setInput({ ...input, publicEnabled })} />
      </div>
      <p className="fh-form-hint"><InfoOutlined aria-hidden="true" /> {nothing ? 'Mindestens eines von beiden muss an sein.' : 'Das ist eine Vorschau. Noch ist nichts gespeichert.'}</p>
    </ResponsiveDialog>
  );
}
