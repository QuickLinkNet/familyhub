import { AddShoppingCartRounded } from '@mui/icons-material';
import { Box, IconButton, Stack, Typography } from '@mui/material';
import type { CSSProperties } from 'react';
import { mealTypes } from '../constants/meals';
import type { MealPlanEntry, MealRecipe } from '../types/meal';
import { localDate } from '../utils/mealDates';
import { plate } from '../utils/plate';
import { MealPlate } from './MealPlate';

interface MealWeekSummaryProps {
  entries: MealPlanEntry[];
  recipes: MealRecipe[];
  onShopping: (recipe: MealRecipe) => void;
}

const weekday = new Intl.DateTimeFormat('de-DE', { weekday: 'short' });

export function MealWeekSummary({ entries, recipes, onShopping }: MealWeekSummaryProps) {
  const today = localDate(new Date());
  const planned = entries.length;
  const free = Math.max(0, 21 - planned);
  const recipeById = new Map(recipes.map(recipe => [recipe.id, recipe]));
  const recipeEntries = entries.filter(entry => entry.date >= today && entry.recipeId && recipeById.get(entry.recipeId)?.ingredients.length);
  const seen = new Set<string>();
  const ingredients = recipeEntries.filter(entry => {
    if (!entry.recipeId || seen.has(entry.recipeId)) return false;
    seen.add(entry.recipeId);
    return true;
  }).map(entry => ({ entry, recipe: recipeById.get(entry.recipeId!)! }));
  const freeByType = mealTypes.map(type => [type, Math.max(0, 7 - entries.filter(entry => entry.mealType === type).length)] as const);
  const sortedFree = freeByType.sort((a, b) => b[1] - a[1]);
  const mostCommon = sortedFree[0] && sortedFree[0][1] > (sortedFree[1]?.[1] ?? -1) ? sortedFree[0][0] : undefined;
  const mealLabel = mostCommon === 'BREAKFAST' ? 'morgens' : mostCommon === 'LUNCH' ? 'mittags' : 'abends';

  return (
    <Stack className="fh-meal-week-summary" gap={1.5}>
      <Stack direction="row" gap={1.5} alignItems="center">
        <Box className="fh-meal-progress-ring" style={{ '--fh-meal-progress': `${planned / 21 * 100}%` } as CSSProperties}><strong>{planned}</strong></Box>
        <Box><Typography fontWeight={800}>{planned} von 21 Mahlzeiten geplant</Typography><Typography variant="body2" color="text.secondary">Noch frei: {free}{mostCommon ? ` · meist ${mealLabel}` : ''}</Typography></Box>
      </Stack>
      {ingredients.length > 0 && <Box className="fh-meal-ingredients"><Typography className="fh-meal-section-label">Zutaten aus dem Plan</Typography><Stack gap={0.75} mt={1}>{ingredients.map(({ entry, recipe }) => <Stack className="fh-meal-ingredient-row" key={recipe.id} direction="row" alignItems="center" gap={1}><MealPlate {...plate(recipe)} size="sm" /><Box flex={1} minWidth={0}><Typography fontWeight={800} noWrap>{recipe.title}</Typography><Typography variant="caption" color="text.secondary">{weekday.format(new Date(`${entry.date}T12:00:00`))} · {recipe.ingredients.length} Zutaten</Typography></Box><IconButton aria-label={`${recipe.title} zur Einkaufsliste hinzufügen`} onClick={() => onShopping(recipe)}><AddShoppingCartRounded /></IconButton></Stack>)}</Stack></Box>}
    </Stack>
  );
}
