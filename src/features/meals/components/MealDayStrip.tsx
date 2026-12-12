import { Box, Stack, Typography } from '@mui/material';
import { mealTypes } from '../constants/meals';
import type { MealPlanEntry } from '../types/meal';
import { localDate } from '../utils/mealDates';

interface MealDayStripProps {
  days: Date[];
  selected: string;
  entries: MealPlanEntry[];
  onSelect: (date: string) => void;
}

const weekday = new Intl.DateTimeFormat('de-DE', { weekday: 'short' });
const dateFormat = new Intl.DateTimeFormat('de-DE', { day: 'numeric' });

export function MealDayStrip({ days, selected, entries, onSelect }: MealDayStripProps) {
  const today = localDate(new Date());
  return (
    <Stack className="fh-meal-day-strip" direction="row" role="tablist" aria-label="Tage der Woche">
      {days.map(day => {
        const date = localDate(day);
        const count = mealTypes.filter(type => entries.some(entry => entry.date === date && entry.mealType === type)).length;
        const isSelected = selected === date;
        return (
          <Box className={`fh-meal-day-pill${isSelected ? ' fh-meal-day-pill--selected' : ''}${date < today ? ' fh-meal-day-pill--past' : ''}`} role="tab" aria-selected={isSelected} tabIndex={isSelected ? 0 : -1} key={date} onClick={() => onSelect(date)} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') onSelect(date); }}>
            <Typography>{weekday.format(day).replace('.', '')}</Typography>
            <strong>{dateFormat.format(day)}</strong>
            <span className="fh-meal-day-dots" aria-label={`${count} von 3 geplant`}>{mealTypes.map(type => <i className={entries.some(entry => entry.date === date && entry.mealType === type) ? 'is-filled' : ''} key={type} />)}</span>
          </Box>
        );
      })}
    </Stack>
  );
}
