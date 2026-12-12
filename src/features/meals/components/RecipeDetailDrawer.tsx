import { AccessTimeRounded, CloseRounded, EditRounded, GroupRounded, ShoppingCartRounded } from '@mui/icons-material';
import { Box, Button, Chip, Divider, Drawer, IconButton, List, ListItem, Stack, Typography, useMediaQuery, useTheme } from '@mui/material';
import type { MealRecipe } from '../types/meal';
import { recipeCategoryMeta } from '../constants/meals';
import { MealPlate } from './MealPlate';

interface RecipeDetailDrawerProps {
  recipe: MealRecipe | null;
  canManage: boolean;
  onClose: () => void;
  onShopping: (recipe: MealRecipe) => void;
  onEdit: (recipe: MealRecipe) => void;
}

export function RecipeDetailDrawer({ recipe, canManage, onClose, onShopping, onEdit }: RecipeDetailDrawerProps) {
  const theme = useTheme();
  const mobile = useMediaQuery(theme.breakpoints.down('sm'));
  const category = recipe ? recipeCategoryMeta[recipe.category] : null;
  return (
    <Drawer
      open={recipe !== null}
      anchor={mobile ? 'bottom' : 'right'}
      onClose={onClose}
      PaperProps={{ className: 'fh-recipe-detail-drawer' }}
    >
      {recipe && <Stack className="fh-recipe-detail-content" gap={2}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
          <MealPlate icon={recipe.icon} color={recipe.color} size="lg" label={recipe.title} />
          <IconButton aria-label="Rezept schließen" onClick={onClose}><CloseRounded /></IconButton>
        </Stack>
        <Typography className="fh-recipe-category">{category?.label}</Typography>
        <Typography className="fh-recipe-detail-title" component="h2">{recipe.title}</Typography>
        {recipe.description && <Typography color="text.secondary">{recipe.description}</Typography>}
        <Stack direction="row" gap={0.75} flexWrap="wrap">
          {category && <Chip label={category.label} />}
          {recipe.prepMinutes && <Chip icon={<AccessTimeRounded />} label={`${recipe.prepMinutes} Min.`} />}
          <Chip icon={<GroupRounded />} label={`${recipe.servings} Portionen`} />
        </Stack>
        <Divider />
        <Box><Typography className="fh-meal-section-label">Zutaten</Typography><List dense>{recipe.ingredients.map((ingredient, index) => <ListItem disableGutters key={ingredient.id ?? `${ingredient.name}-${index}`}><Typography>{ingredient.quantity ? `${ingredient.quantity} ` : ''}{ingredient.name}</Typography></ListItem>)}</List></Box>
        {recipe.instructions.length > 0 && <Box><Typography className="fh-meal-section-label">Zubereitung</Typography><List dense>{recipe.instructions.map((step, index) => <ListItem disableGutters key={`${step}-${index}`}><Typography><strong>{index + 1}.</strong> {step}</Typography></ListItem>)}</List></Box>}
        <Stack className="fh-recipe-detail-actions" direction={{ xs: 'column', sm: 'row' }} gap={1}>
          <Button variant="contained" startIcon={<ShoppingCartRounded />} disabled={recipe.ingredients.length === 0} onClick={() => onShopping(recipe)}>Zutaten zum Einkauf</Button>
          {canManage && <Button variant="outlined" startIcon={<EditRounded />} onClick={() => onEdit(recipe)}>Bearbeiten</Button>}
        </Stack>
      </Stack>}
    </Drawer>
  );
}
