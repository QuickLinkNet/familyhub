import { CalendarMonthRounded } from '@mui/icons-material';
import { TextField } from '@mui/material';
import { useState } from 'react';
import { addDays, formatDay, localDate } from '../../utils/dates';
import { ChoiceChips } from './ChoiceChips';

interface DayPickerProps {
  label: string;
  value: string;
  onChange: (day: string) => void;
  /** Chip „kein Datum“ statt Heute und Morgen, Wert `''`. */
  none?: string;
}

const other = 'other';

/** Heute, Morgen oder ein anderes Datum, auf Wunsch auch keines. Ein anderes gewähltes Datum steht als eigener Chip da. */
export function DayPicker({ label, value, onChange, none }: DayPickerProps) {
  const [calendarOpen, setCalendarOpen] = useState(false);
  const today = localDate();
  const tomorrow = localDate(addDays(new Date(), 1));
  const fixed = none ? [{ value: '', label: none }] : [{ value: today, label: 'Heute' }, { value: tomorrow, label: 'Morgen' }];
  const isOther = !fixed.some(option => option.value === value);
  return (
    <>
      <ChoiceChips
        label={label}
        value={value}
        onChange={next => {
          setCalendarOpen(next === other);
          if (next !== other) onChange(next);
        }}
        options={[
          ...fixed,
          ...(isOther ? [{ value, label: formatDay(value, { weekday: 'short', day: 'numeric', month: 'short' }) }] : []),
          { value: other, label: 'Datum …', icon: <CalendarMonthRounded /> },
        ]}
      />
      {calendarOpen && (
        <TextField
          autoFocus
          fullWidth
          type="date"
          value={value}
          onChange={event => event.target.value && onChange(event.target.value)}
          slotProps={{ htmlInput: { 'aria-label': `${label} Datum` } }}
          sx={{ mt: 1 }}
        />
      )}
    </>
  );
}
