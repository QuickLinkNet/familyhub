import { AddRounded, MenuBookRounded } from '@mui/icons-material';
import { Box, Chip, Stack, Typography } from '@mui/material';
import { useMemo, useState } from 'react';
import { recipeCategories, recipeCategoryMeta } from '../constants/meals';
import type { MealRecipe, RecipeCategory } from '../types/meal';
import { RecipeShelfCard } from './RecipeShelfCard';

interface RecipeShelfProps {
  recipes: MealRecipe[];
  canManage: boolean;
  onCreate: () => void;
  onPlan: (recipe: MealRecipe) => void;
  onShopping: (recipe: MealRecipe) => void;
  onView: (recipe: MealRecipe) => void;
  onEdit: (recipe: MealRecipe) => void;
  onDelete: (recipe: MealRecipe) => void;
}

export function RecipeShelf({ recipes, canManage, onCreate, onPlan, onShopping, onView, onEdit, onDelete }: RecipeShelfProps) {
  const [filter, setFilter] = useState<'ALL' | RecipeCategory>('ALL');
  const categories = useMemo(() => recipeCategories.filter(category => recipes.some(recipe => recipe.category === category)), [recipes]);
  const visible = filter === 'ALL' ? recipes : recipes.filter(recipe => recipe.category === filter);
  return (
    <Stack className="fh-recipe-shelf" gap={1.5}>
      <Stack className="fh-recipe-shelf-heading" direction={{ xs: 'column', sm: 'row' }} gap={1} justifyContent="space-between" alignItems={{ sm: 'center' }}>
        <Stack direction="row" gap={1} alignItems="center"><Box className="fh-atelier-card-icon"><MenuBookRounded /></Box><Typography variant="h5">Lieblingsgerichte</Typography><Typography color="text.secondary">· {recipes.length} im Regal</Typography></Stack>
        <Stack className="fh-recipe-filters" direction="row" gap={0.5} sx={{ overflowX: 'auto' }}>
          <Chip label="Alle" onClick={() => setFilter('ALL')} color={filter === 'ALL' ? 'primary' : 'default'} />
          {categories.map(category => <Chip key={category} label={recipeCategoryMeta[category].label} onClick={() => setFilter(category)} color={filter === category ? 'primary' : 'default'} />)}
        </Stack>
      </Stack>
      {visible.length > 0 ? <Box className="fh-recipe-shelf-grid">{visible.map(recipe => <RecipeShelfCard key={recipe.id} recipe={recipe} canManage={canManage} onPlan={() => onPlan(recipe)} onShopping={() => onShopping(recipe)} onView={() => onView(recipe)} onEdit={() => onEdit(recipe)} onDelete={() => onDelete(recipe)} />)}{canManage && <button className="fh-recipe-new-card" type="button" onClick={onCreate}><AddRounded /><strong>Neues Gericht</strong><span>Was mögt ihr besonders gern?</span></button>}</Box> : <Stack className="fh-recipe-empty" direction={{ xs: 'column', sm: 'row' }} gap={2} alignItems="center">{canManage && <button className="fh-recipe-new-card" type="button" onClick={onCreate}><AddRounded /><strong>Neues Gericht</strong><span>Was mögt ihr besonders gern?</span></button>}<Typography className="fh-meal-slot-hand">Euer Regal ist noch leer. Ihr könnt trotzdem jede Mahlzeit direkt eintragen.</Typography></Stack>}
    </Stack>
  );
}
