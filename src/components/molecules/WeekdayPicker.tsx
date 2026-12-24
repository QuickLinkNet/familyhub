import { Button, Stack, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';

const weekdays = [
  { value: 1, label: 'Mo' },
  { value: 2, label: 'Di' },
  { value: 3, label: 'Mi' },
  { value: 4, label: 'Do' },
  { value: 5, label: 'Fr' },
  { value: 6, label: 'Sa' },
  { value: 7, label: 'So' },
];

interface WeekdayPickerProps {
  /** Überschrift und Vorlesetext der Gruppe. */
  label: string;
  value: number[];
  onChange: (days: number[]) => void;
}

/** Wochentage zum An- und Abwählen, mit „Werktags“ und „Täglich“. */
export function WeekdayPicker({ label, value, onChange }: WeekdayPickerProps) {
  return (
    <Stack className="fh-weekdays" spacing={0.5}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" gap={1} flexWrap="wrap">
        <Typography variant="subtitle2">{label}</Typography>
        <Stack direction="row" gap={0.5}>
          <Button size="small" onClick={() => onChange([1, 2, 3, 4, 5])}>Werktags</Button>
          <Button size="small" onClick={() => onChange([1, 2, 3, 4, 5, 6, 7])}>Täglich</Button>
        </Stack>
      </Stack>
      <ToggleButtonGroup
        value={value}
        onChange={(_, days: number[]) => onChange(days)}
        aria-label={label}
      >
        {weekdays.map(day => <ToggleButton key={day.value} value={day.value} aria-label={day.label}>{day.label}</ToggleButton>)}
      </ToggleButtonGroup>
      {value.length === 0 && <Typography variant="caption" color="error">Bitte mindestens einen Wochentag auswählen.</Typography>}
    </Stack>
  );
}
