import { CheckRounded, ContentCopyRounded } from '@mui/icons-material';
import { Button, TextField } from '@mui/material';
import { ChoiceChips } from '../../../components/molecules/ChoiceChips';
import { FormField } from '../../../components/molecules/FormField';
import { useCopy } from '../../../hooks/useCopy';

const durations = [{ value: '1d', label: '1 Tag' }, { value: '7d', label: '7 Tage' }, { value: '30d', label: '30 Tage' }, { value: 'never', label: 'Unbegrenzt' }];

export const validPin = (pin: string) => pin === '' || pin.length >= 4;

interface LinkFieldsProps {
  duration: string;
  pin: string;
  onDuration: (duration: string) => void;
  onPin: (pin: string) => void;
  /** Bisherige Gültigkeit, solange keine neue gewählt ist. */
  current?: string;
  pinLabel?: string;
}

/** Dauer und PIN, gleich für Alben und Familienlinks. */
export function LinkFields({ duration, pin, onDuration, onPin, current, pinLabel = 'PIN' }: LinkFieldsProps) {
  return (
    <>
      <FormField label="Wie lange gültig?">
        <ChoiceChips label="Wie lange gültig?" value={duration} onChange={onDuration} options={durations} />
        {current && !duration && <p className="fh-form-hint">Gilt bisher {current}. Ohne neue Wahl bleibt das so.</p>}
      </FormField>
      <FormField label={pinLabel} optional htmlFor="link-pin">
        <TextField id="link-pin" fullWidth value={pin} onChange={event => onPin(event.target.value.replace(/\D/g, '').slice(0, 8))} error={!validPin(pin)} helperText="4 bis 8 Ziffern" autoComplete="off" slotProps={{ htmlInput: { inputMode: 'numeric' } }} />
      </FormField>
    </>
  );
}

/** Der fertige Link zum Kopieren. */
export function NewLinkCard({ url, note }: { url: string; note: string }) {
  const { copied, failed, copy } = useCopy();
  return (
    <div className="fh-new-link" role="status">
      <CheckRounded />
      <p><strong>Link ist fertig</strong><small>{failed ? 'Kopieren geht hier nicht. Bitte den Link markieren und selbst kopieren.' : note}</small></p>
      <TextField fullWidth value={url} slotProps={{ htmlInput: { readOnly: true, 'aria-label': 'Neuer Link', onFocus: (event: React.FocusEvent<HTMLInputElement>) => event.target.select() } }} />
      <Button variant="contained" startIcon={copied ? <CheckRounded /> : <ContentCopyRounded />} onClick={() => void copy(url)}>{copied ? 'Kopiert' : 'Kopieren'}</Button>
    </div>
  );
}
