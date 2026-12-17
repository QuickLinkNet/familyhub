import { AccessTimeRounded, CloseRounded, ShoppingCartOutlined } from '@mui/icons-material';
import { IconButton } from '@mui/material';
import { useState, type CSSProperties } from 'react';
import { recipeCategoryMeta } from '../constants/meals';
import type { MealRecipe } from '../types/meal';
import { plate } from '../utils/plate';
import { MealPlate } from './MealPlate';

/** Kopf der Rezeptansicht: großes Foto oder der Teller auf seiner Farbe. */
export function RecipeHero({ recipe, titleId, onClose }: { recipe: MealRecipe; titleId: string; onClose: () => void }) {
  const { photo, ...symbol } = plate(recipe);
  const [broken, setBroken] = useState<string | null>(null);
  const visible = photo && photo !== broken;
  const count = recipe.ingredients.length;
  return (
    <header className={`fh-recipe-hero${visible ? ' has-photo' : ''}`} style={{ '--fh-meal-color': recipe.color } as CSSProperties}>
      {visible ? <img src={photo} alt="" onError={() => setBroken(photo)} /> : <MealPlate {...symbol} size="xl" />}
      <IconButton aria-label="Rezept schließen" onClick={onClose}><CloseRounded /></IconButton>
      <div>
        <p className="fh-page-eyebrow">{recipeCategoryMeta[recipe.category].label}</p>
        <h2 id={titleId}>{recipe.title}</h2>
        <p className="fh-recipe-facts">
          {recipe.prepMinutes && <span><AccessTimeRounded />{recipe.prepMinutes} Min.</span>}
          <span><ShoppingCartOutlined />{count === 0 ? 'Noch keine Zutaten' : `${count} ${count === 1 ? 'Zutat' : 'Zutaten'}`}</span>
        </p>
      </div>
    </header>
  );
}
