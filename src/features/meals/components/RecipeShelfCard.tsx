import { AccessTimeRounded, AddShoppingCartRounded, CalendarMonthRounded, GroupRounded, MoreHorizRounded } from '@mui/icons-material';
import { Button, Card, CardContent, IconButton, Menu, MenuItem, Stack, Typography } from '@mui/material';
import { useState } from 'react';
import { recipeCategoryMeta } from '../constants/meals';
import type { MealRecipe } from '../types/meal';
import { plate } from '../utils/plate';
import { MealPlate } from './MealPlate';

interface RecipeShelfCardProps {
  recipe: MealRecipe;
  canManage: boolean;
  onPlan: () => void;
  onShopping: () => void;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function RecipeShelfCard({ recipe, canManage, onPlan, onShopping, onView, onEdit, onDelete }: RecipeShelfCardProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const category = recipeCategoryMeta[recipe.category];

  return (
    <Card className="fh-recipe-shelf-card" component="article" onClick={onView}>
      <CardContent>
        <Stack className="fh-recipe-card-top" direction="row" justifyContent="space-between" alignItems="flex-start">
          <MealPlate {...plate(recipe)} size="md" label={recipe.title} />
          <Stack className="fh-recipe-card-tools" alignItems="flex-end" gap={0.25}>
            <Typography className="fh-recipe-category">{category.label}</Typography>
            {canManage && <IconButton aria-label="Rezept bearbeiten oder löschen" onClick={event => { event.stopPropagation(); setAnchor(event.currentTarget); }}><MoreHorizRounded /></IconButton>}
          </Stack>
        </Stack>
        <h3 className="fh-recipe-title"><button type="button">{recipe.title}</button></h3>
        <Stack className="fh-recipe-meta" direction="row" gap={1} flexWrap="wrap">
          {recipe.prepMinutes && <span><AccessTimeRounded /> {recipe.prepMinutes} Min.</span>}
          <span><GroupRounded /> {recipe.servings}</span>
          <span>{recipe.ingredients.length} Zutaten</span>
        </Stack>
        <Stack className="fh-recipe-card-actions" direction="row" gap={0.75} mt={1.25}>
          {canManage && <Button className="fh-recipe-plan-button" size="small" startIcon={<CalendarMonthRounded />} onClick={event => { event.stopPropagation(); onPlan(); }}>Einplanen</Button>}
          <IconButton size="small" aria-label={`${recipe.title} Zutaten einkaufen`} onClick={event => { event.stopPropagation(); onShopping(); }}><AddShoppingCartRounded /></IconButton>
        </Stack>
        <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)} onClick={event => event.stopPropagation()}>
          <MenuItem onClick={() => { setAnchor(null); onEdit(); }}>Bearbeiten</MenuItem>
          <MenuItem onClick={() => { setAnchor(null); onDelete(); }}>Löschen</MenuItem>
        </Menu>
      </CardContent>
    </Card>
  );
}
