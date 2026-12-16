import { Box, Stack, Typography } from '@mui/material';
import type { KeyboardEvent } from 'react';
import { mealMeta, mealTypes } from '../constants/meals';
import type { MealPlanEntry, MealRecipe, MealType } from '../types/meal';
import { localDate } from '../utils/mealDates';
import { MealSlotCell } from './MealSlotCell';
import { MealTypeIcon } from './MealTypeIcon';

interface MealWeekTableProps {
  days: Date[];
  entries: MealPlanEntry[];
  recipes: MealRecipe[];
  canManage: boolean;
  onPlan: (date: string, type: MealType) => void;
  onRemove: (entry: MealPlanEntry) => void;
  onOpenRecipe: (recipe: MealRecipe) => void;
}

const dayFormat = new Intl.DateTimeFormat('de-DE', { weekday: 'short' });
const dateFormat = new Intl.DateTimeFormat('de-DE', { day: 'numeric' });

export function MealWeekTable({ days, entries, recipes, canManage, onPlan, onRemove, onOpenRecipe }: MealWeekTableProps) {
  const today = localDate(new Date());
  const dates = days.map(localDate);
  const firstEmpty = canManage
    ? dates.flatMap(date => mealTypes.map(type => ({ date, type }))).find(slot => slot.date >= today && !entries.some(entry => entry.date === slot.date && entry.mealType === slot.type))
    : undefined;
  const recipeById = new Map(recipes.map(recipe => [recipe.id, recipe]));

  const moveFocus = (event: KeyboardEvent<HTMLDivElement>, date: string, type: MealType) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    const dateIndex = dates.indexOf(date);
    const typeIndex = mealTypes.indexOf(type);
    const nextDate = dateIndex + (event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0);
    const nextType = typeIndex + (event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0);
    const targetDate = dates[nextDate];
    const targetType = mealTypes[nextType];
    if (!targetDate || !targetType) return;
    document.querySelector<HTMLElement>(`[data-meal-cell="${targetDate}-${targetType}"]`)?.focus();
  };

  return (
    <Box className="fh-meal-week-table" role="grid" aria-label="Wochentisch">
      <Box className="fh-meal-week-row fh-meal-week-row--header" role="row">
        <Box role="columnheader" />
        {days.map(day => {
          const date = localDate(day);
          const isToday = date === today;
          return (
            <Stack key={date} className={`fh-meal-day-header${isToday ? ' fh-meal-day-header--today' : ''}${date < today ? ' fh-meal-day-header--past' : ''}`} role="columnheader" aria-current={isToday ? 'date' : undefined}>
              {isToday && <Typography className="fh-meal-today-pill">Heute</Typography>}
              <Typography className="fh-meal-day-weekday">{dayFormat.format(day).replace('.', '')}</Typography>
              <Typography className="fh-meal-day-number">{dateFormat.format(day)}</Typography>
            </Stack>
          );
        })}
      </Box>
      {mealTypes.map(type => (
        <Box className="fh-meal-week-row" role="row" key={type}>
          <Stack className={`fh-meal-row-label fh-meal-row-label--${type.toLowerCase()}`} role="rowheader">
            <MealTypeIcon type={type} />
            <Typography>{mealMeta[type].label.replace('essen', '')}</Typography>
          </Stack>
          {days.map(day => {
            const date = localDate(day);
            const entry = entries.find(item => item.date === date && item.mealType === type);
            const recipe = entry?.recipeId ? recipeById.get(entry.recipeId) : undefined;
            return (
              <Box className={date === today ? 'fh-meal-day-cell fh-meal-day-cell--today' : 'fh-meal-day-cell'} key={`${date}-${type}`} data-meal-cell={`${date}-${type}`}>
                <MealSlotCell
                  date={new Intl.DateTimeFormat('de-DE', { weekday: 'long', day: 'numeric', month: 'long' }).format(day)}
                  type={type}
                  entry={entry}
                  recipe={recipe}
                  canManage={canManage}
                  today={date === today}
                  past={date < today}
                  invite={firstEmpty?.date === date && firstEmpty.type === type}
                  onPlan={() => onPlan(date, type)}
                  onRemove={() => entry && onRemove(entry)}
                  onOpenRecipe={() => recipe && onOpenRecipe(recipe)}
                  onKeyMove={event => moveFocus(event, date, type)}
                />
              </Box>
            );
          })}
        </Box>
      ))}
    </Box>
  );
}
