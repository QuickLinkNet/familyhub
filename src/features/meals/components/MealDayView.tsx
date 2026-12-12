import { Stack, Typography } from '@mui/material';
import { mealTypes } from '../constants/meals';
import type { MealPlanEntry, MealRecipe, MealType } from '../types/meal';
import { localDate } from '../utils/mealDates';
import { MealTodayPanel } from './MealTodayPanel';

interface MealDayViewProps {
  date: Date;
  entries: MealPlanEntry[];
  recipes: MealRecipe[];
  canManage: boolean;
  onPlan: (type: MealType) => void;
  onShopping: (recipe: MealRecipe) => void;
  onRecipe: (recipe: MealRecipe) => void;
}

const heading = new Intl.DateTimeFormat('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });

export function MealDayView({ date, entries, recipes, canManage, onPlan, onShopping, onRecipe }: MealDayViewProps) {
  const dateValue = localDate(date);
  const count = mealTypes.filter(type => entries.some(entry => entry.date === dateValue && entry.mealType === type)).length;
  return (
    <Stack className="fh-meal-day-view" gap={1.5}>
      <Stack direction="row" justifyContent="space-between" alignItems="baseline"><Typography component="h2">{heading.format(date)}</Typography><Typography className="fh-meal-day-count">{count} von 3</Typography></Stack>
      <MealTodayPanel date={date} entries={entries} recipes={recipes} canManage={canManage} onPlan={onPlan} onShopping={onShopping} onRecipe={onRecipe} eyebrowLabel={dateValue === localDate(new Date()) ? 'Heute' : weekdayLabel(date)} />
    </Stack>
  );
}

function weekdayLabel(date: Date) {
  return new Intl.DateTimeFormat('de-DE', { weekday: 'long' }).format(date);
}
