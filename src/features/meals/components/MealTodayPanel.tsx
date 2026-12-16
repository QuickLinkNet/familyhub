import { AccessTimeRounded, AddRounded, GroupRounded, MenuBookRounded, ShoppingCartRounded } from '@mui/icons-material';
import { Box, Button, Chip, Stack, Typography } from '@mui/material';
import { mealMeta, mealTypes } from '../constants/meals';
import type { MealPlanEntry, MealRecipe, MealType } from '../types/meal';
import { localDate } from '../utils/mealDates';
import { MealPlate } from './MealPlate';
import { MealTypeIcon } from './MealTypeIcon';

interface MealTodayPanelProps {
  date: Date;
  entries: MealPlanEntry[];
  recipes: MealRecipe[];
  canManage: boolean;
  onPlan: (type: MealType) => void;
  onShopping: (recipe: MealRecipe) => void;
  onRecipe: (recipe: MealRecipe) => void;
}

const weekday = new Intl.DateTimeFormat('de-DE', { weekday: 'long' });

export function MealTodayPanel({ date, entries, recipes, canManage, onPlan, onShopping, onRecipe }: MealTodayPanelProps) {
  const recipeById = new Map(recipes.map(recipe => [recipe.id, recipe]));
  const planned = mealTypes
    .map(type => ({ type, entry: entries.find(item => item.mealType === type) }))
    .filter(item => item.entry);
  const main = planned.find(item => item.type === 'DINNER') ?? planned.at(-1);
  const mainRecipe = main?.entry?.recipeId ? recipeById.get(main.entry.recipeId) : undefined;
  const mainType = main?.type ?? 'DINNER';
  const secondary = mealTypes
    .filter(type => type !== mainType)
    .map(type => ({ type, entry: entries.find(item => item.mealType === type) }));
  const isToday = localDate(date) === localDate(new Date());

  return (
    <Stack className="fh-meal-today-panel" gap={1.5}>
      <Box className="fh-meal-today-hero">
        <Typography className="fh-meal-today-eyebrow">
          <span className="fh-meal-live-dot" /> {isToday ? `Heute · ${weekday.format(date)}` : weekday.format(date)}
        </Typography>
        {main?.entry ? (
          <>
            <Stack className="fh-meal-today-main" direction="row" gap={1.5} alignItems="center">
              {mainRecipe ? <MealPlate icon={mainRecipe.icon} color={mainRecipe.color} size="lg" label={main.entry.title} /> : <MealTypeIcon type={main.type} className="fh-meal-today-type-icon" />}
              <Box minWidth={0}>
                <Typography className="fh-meal-today-kind">{mealMeta[main.type].label}</Typography>
                <Typography className="fh-meal-today-title">{main.entry.title}</Typography>
                {mainRecipe && (
                  <Stack direction="row" gap={1} flexWrap="wrap" mt={0.75}>
                    <Chip icon={<AccessTimeRounded />} label={`${mainRecipe.prepMinutes ?? '–'} Min.`} />
                    <Chip icon={<GroupRounded />} label={`${mainRecipe.servings} Portionen`} />
                  </Stack>
                )}
              </Box>
            </Stack>
            {mainRecipe && (
              <Stack className="fh-meal-today-actions" direction="row" gap={1} mt={1.5}>
                <Button startIcon={<ShoppingCartRounded />} onClick={() => onShopping(mainRecipe)}>
                  <span className="fh-meal-shopping-label-desktop">Zutaten zum Einkauf</span>
                  <span className="fh-meal-shopping-label-mobile">Zum Einkauf</span>
                </Button>
                <Button variant="outlined" startIcon={<MenuBookRounded />} onClick={() => onRecipe(mainRecipe)}>Rezept</Button>
              </Stack>
            )}
          </>
        ) : (
          <Stack className="fh-meal-today-empty" gap={1}>
            <Typography>{isToday ? 'Für heute' : `Für ${weekday.format(date)}`} ist noch nichts geplant.</Typography>
            {canManage && <Button onClick={() => onPlan('DINNER')}>Abendessen planen</Button>}
          </Stack>
        )}
      </Box>
      {secondary.length > 0 && (
        <Stack className="fh-meal-today-secondary-grid" direction={{ xs: 'column', sm: 'row' }} gap={1}>
          {secondary.map(({ type, entry }) => {
            const recipe = entry?.recipeId ? recipeById.get(entry.recipeId) : undefined;
            return (
              <Stack className="fh-meal-today-secondary" direction="row" alignItems="center" gap={1.25} key={type}>
                <MealTypeIcon type={type} />
                <Box minWidth={0} flex={1}>
                  <Typography className="fh-meal-today-kind">{mealMeta[type].label}</Typography>
                  {entry ? (
                    <Typography noWrap title={entry.title}>{entry.title}</Typography>
                  ) : canManage ? (
                    <Button className="fh-meal-today-plan" size="small" startIcon={<AddRounded />} aria-label={`${mealMeta[type].label} planen`} onClick={() => onPlan(type)}>planen</Button>
                  ) : (
                    <Typography className="fh-meal-today-free">noch frei</Typography>
                  )}
                  {entry?.note && <Typography className="fh-meal-slot-hand" noWrap>{entry.note}</Typography>}
                </Box>
                {recipe && <MealPlate icon={recipe.icon} color={recipe.color} size="sm" label={recipe.title} />}
              </Stack>
            );
          })}
        </Stack>
      )}
    </Stack>
  );
}
