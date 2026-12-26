import { CalendarMonthOutlined, EditOutlined, LinkRounded, ShoppingCartOutlined } from '@mui/icons-material';
import { Button, Drawer, IconButton, useMediaQuery, useTheme } from '@mui/material';
import { Fragment, useId, useState } from 'react';
import { NumberStepper } from '../../../components/molecules/NumberStepper';
import type { MealRecipe } from '../types/meal';
import { siteName } from '../../recipe-magnet/utils/links';
import { scaleQuantity } from '../utils/quantity';
import { RecipeHero } from './RecipeHero';

interface RecipeDetailDrawerProps {
  recipe: MealRecipe;
  canManage: boolean;
  onClose: () => void;
  onShopping: (recipe: MealRecipe, servings: number) => void;
  onPlan: (recipe: MealRecipe) => void;
  onEdit: (recipe: MealRecipe) => void;
}

/** Rezept ansehen: Mengen rechnen mit den Portionen mit, das Rezept selbst bleibt, wie es ist. */
export function RecipeDetailDrawer({ recipe, canManage, onClose, onShopping, onPlan, onEdit }: RecipeDetailDrawerProps) {
  const mobile = useMediaQuery(useTheme().breakpoints.down('sm'));
  const [servings, setServings] = useState(recipe.servings);
  const titleId = useId();
  const base = `${recipe.servings} ${recipe.servings === 1 ? 'Portion' : 'Portionen'}`;
  return (
    <Drawer open anchor={mobile ? 'bottom' : 'right'} onClose={onClose} PaperProps={{ className: 'fh-recipe-detail', role: 'dialog', 'aria-modal': true, 'aria-labelledby': titleId }}>
      <RecipeHero recipe={recipe} titleId={titleId} onClose={onClose} />
      <div className="fh-recipe-detail-body" tabIndex={0} role="group" aria-label="Zutaten und Zubereitung">
        {recipe.description && <p className="fh-recipe-description">{recipe.description}</p>}
        <div className="fh-recipe-servings">
          <h3>Zutaten<small aria-live="polite">{servings === recipe.servings ? `Rezept für ${base}` : `umgerechnet von ${base}`}</small></h3>
          <NumberStepper label="Portionen" unit="Port." value={servings} min={1} max={50} onChange={setServings} />
        </div>
        {recipe.ingredients.length === 0
          ? <p className="fh-recipe-none">Noch keine Zutaten</p>
          : <dl>{recipe.ingredients.map((ingredient, index) => <Fragment key={ingredient.id ?? index}><dt>{scaleQuantity(ingredient.quantity ?? '', servings / recipe.servings)}</dt><dd>{ingredient.name}</dd></Fragment>)}</dl>}
        {recipe.instructions.length > 0 && <>
          <h3>Zubereitung</h3>
          <ol>{recipe.instructions.map((step, index) => <li key={index}><i aria-hidden="true">{index + 1}</i><span>{step}</span></li>)}</ol>
        </>}
        {recipe.sourceUrl && <a className="fh-recipe-source" href={recipe.sourceUrl} target="_blank" rel="noreferrer noopener"><LinkRounded /><span>Gefangen bei <b>{siteName(recipe.sourceUrl)}</b></span></a>}
      </div>
      <footer>
        <Button variant="contained" startIcon={<ShoppingCartOutlined />} disabled={recipe.ingredients.length === 0} onClick={() => onShopping(recipe, servings)}>Zum Einkauf</Button>
        {canManage && <>
          <Button startIcon={<CalendarMonthOutlined />} onClick={() => onPlan(recipe)}>Einplanen</Button>
          <IconButton aria-label="Gericht bearbeiten" onClick={() => onEdit(recipe)}><EditOutlined /></IconButton>
        </>}
      </footer>
    </Drawer>
  );
}
