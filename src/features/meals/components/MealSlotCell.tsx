import { AccessTimeRounded, AddRounded, CloseRounded } from '@mui/icons-material';
import { Box, IconButton, Stack, Typography } from '@mui/material';
import type { KeyboardEvent } from 'react';
import { mealMeta } from '../constants/meals';
import type { MealPlanEntry, MealRecipe, MealType } from '../types/meal';
import { plate } from '../utils/plate';
import { MealPlate } from './MealPlate';

interface MealSlotCellProps {
  date: string;
  type: MealType;
  entry?: MealPlanEntry;
  recipe?: MealRecipe;
  canManage: boolean;
  today?: boolean;
  past?: boolean;
  invite?: boolean;
  onPlan: () => void;
  onRemove: () => void;
  onOpenRecipe: () => void;
  onKeyMove?: (event: KeyboardEvent<HTMLDivElement>) => void;
}

export function MealSlotCell({ date, type, entry, recipe, canManage, today, past, invite, onPlan, onRemove, onOpenRecipe, onKeyMove }: MealSlotCellProps) {
  const label = entry
    ? `${date}, ${mealMeta[type].label}: ${entry.title}${recipe?.prepMinutes ? `, ${recipe.prepMinutes} Minuten` : ''}`
    : `${date}, ${mealMeta[type].label}: frei${canManage ? ', planen' : ''}`;

  const activate = () => {
    if (entry && recipe) onOpenRecipe();
    else if (!entry && canManage) onPlan();
  };

  return (
    <Box
      className={`fh-meal-slot ${entry ? 'fh-meal-slot--filled' : 'fh-meal-slot--empty'}${today ? ' fh-meal-slot--today' : ''}${past ? ' fh-meal-slot--past' : ''}${invite ? ' fh-meal-slot--invite' : ''}`}
      role="gridcell"
      tabIndex={0}
      aria-label={label}
      onClick={activate}
      onKeyDown={event => {
        onKeyMove?.(event);
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          activate();
        }
        if (event.key === 'Delete' && entry && canManage) {
          event.preventDefault();
          onRemove();
        }
      }}
    >
      {entry && recipe ? (
        <>
          <MealPlate {...plate(recipe)} size="sm" label={recipe.title} />
          <Typography className="fh-meal-slot-title" component="strong" title={entry.title}>{entry.title}</Typography>
          {recipe.prepMinutes && <Typography className="fh-meal-slot-meta"><AccessTimeRounded /> {recipe.prepMinutes} Min.</Typography>}
          {canManage && <IconButton className="fh-meal-slot-remove" aria-label={`${entry.title} entfernen`} onClick={event => { event.stopPropagation(); onRemove(); }}><CloseRounded /></IconButton>}
        </>
      ) : entry ? (
        <Stack className="fh-meal-slot-note" gap={0.25}>
          <Typography className="fh-meal-slot-kind">Notiz</Typography>
          <Typography component="strong" title={entry.title}>{entry.title}</Typography>
          {entry.note && <Typography className="fh-meal-slot-hand">{entry.note}</Typography>}
          {canManage && <IconButton className="fh-meal-slot-remove" aria-label={`${entry.title} entfernen`} onClick={event => { event.stopPropagation(); onRemove(); }}><CloseRounded /></IconButton>}
        </Stack>
      ) : (
        <>
          {invite ? <><AddRounded /> <Typography component="span">Planen</Typography></> : <AddRounded />}
        </>
      )}
    </Box>
  );
}
