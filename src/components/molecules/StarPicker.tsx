import { TextField } from '@mui/material';
import { useState } from 'react';
import { Stars } from '../atoms/Stars';
import { ChoiceChips } from './ChoiceChips';

interface StarPickerProps {
  label: string;
  presets: readonly number[];
  value: number;
  max: number;
  onChange: (value: number) => void;
}

/** Sterne wählen: übliche Werte als Chips, alles andere über „Andere …“. `0` heißt ungültig. */
export function StarPicker({ label, presets, value, max, onChange }: StarPickerProps) {
  const [custom, setCustom] = useState(!presets.includes(value));
  return (
    <>
      <ChoiceChips
        label={label}
        value={custom ? 'other' : String(value)}
        onChange={next => {
          setCustom(next === 'other');
          if (next !== 'other') onChange(Number(next));
        }}
        options={[...presets.map(preset => ({ value: String(preset), label: <Stars value={preset} /> })), { value: 'other', label: 'Andere …' }]}
      />
      {custom && (
        <TextField
          autoFocus
          fullWidth
          value={value || ''}
          onChange={event => onChange(Math.min(max, Number(event.target.value.replace(/\D/g, ''))))}
          helperText={`1 bis ${max.toLocaleString('de-DE')} Sterne`}
          slotProps={{ htmlInput: { inputMode: 'numeric', 'aria-label': `${label} Anzahl` } }}
          sx={{ mt: 1 }}
        />
      )}
    </>
  );
}
