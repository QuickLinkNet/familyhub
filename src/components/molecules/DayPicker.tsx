import { CalendarMonthRounded } from '@mui/icons-material';
import { TextField } from '@mui/material';
import { useState } from 'react';
import { addDays, formatDay, localDate } from '../../utils/dates';
import { ChoiceChips } from './ChoiceChips';

interface DayPickerProps {
  label: string;
  value: string;
  onChange: (day: string) => void;
}

const other = 'other';

/** Heute, Morgen oder ein anderes Datum. Ein anderes gewähltes Datum steht als eigener Chip da. */
export function DayPicker({ label, value, onChange }: DayPickerProps) {
  const [calendarOpen, setCalendarOpen] = useState(false);
  const today = localDate();
  const tomorrow = localDate(addDays(new Date(), 1));
  const isOther = value !== today && value !== tomorrow;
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
          { value: today, label: 'Heute' },
          { value: tomorrow, label: 'Morgen' },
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
