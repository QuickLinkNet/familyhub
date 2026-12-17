import { Autocomplete, TextField } from '@mui/material';
import { useMemo } from 'react';
import { FormField } from '../../../components/molecules/FormField';
import { deviceTimezone, timezoneOptions } from '../utils/timezones';

interface TimezoneFieldProps {
  value: string;
  error: string | null;
  onChange: (value: string) => void;
}

/** Zeitzone als Stadt. Kennt der Browser keine Liste, bleibt ein Textfeld. */
export function TimezoneField({ value, error, onChange }: TimezoneFieldProps) {
  const options = useMemo(timezoneOptions, []);
  const help = error ?? (value === deviceTimezone() ? 'Von deinem Gerät übernommen' : undefined);
  return (
    <FormField label="Uhrzeit wie in" htmlFor="setup-timezone">
      {options.length > 0 ? (
        <Autocomplete
          id="setup-timezone"
          disableClearable
          autoHighlight
          options={options}
          value={options.find(option => option.value === value) ?? options[0]}
          isOptionEqualToValue={(option, current) => option.value === current.value}
          onChange={(_, option) => onChange(option.value)}
          noOptionsText="Keine Stadt gefunden"
          openText="Städte zeigen"
          closeText="Schließen"
          renderInput={params => <TextField {...params} error={Boolean(error)} helperText={help} />}
        />
      ) : <TextField id="setup-timezone" fullWidth value={value} error={Boolean(error)} helperText={help} onChange={event => onChange(event.target.value)} />}
    </FormField>
  );
}
