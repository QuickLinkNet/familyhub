import { AddRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useState } from 'react';
import { newIngredient, type IngredientDraft } from '../utils/recipeDraft';
import { IngredientRow } from './IngredientRow';

const maxIngredients = 50;

export function RecipeIngredientFields({ value, servings, onChange }: { value: IngredientDraft[]; servings: number; onChange: (value: IngredientDraft[]) => void }) {
  const [added, setAdded] = useState<string | null>(null);
  const add = () => {
    if (value.length >= maxIngredients) return;
    const next = newIngredient();
    setAdded(next.key);
    onChange([...value, next]);
  };
  return (
    <section className="fh-recipe-section">
      <h3>Zutaten <small>für {servings} {servings === 1 ? 'Portion' : 'Portionen'}</small></h3>
      <p className="fh-ingredient-head" aria-hidden="true"><span>Menge</span><span>Einheit</span><span>Zutat</span><span>Im Laden</span></p>
      <ul>
        {value.map((ingredient, index) => (
          <IngredientRow
            key={ingredient.key}
            ingredient={ingredient}
            number={index + 1}
            autoFocus={ingredient.key === added}
            onChange={patch => onChange(value.map(item => (item.key === ingredient.key ? { ...item, ...patch } : item)))}
            onRemove={() => onChange(value.filter(item => item.key !== ingredient.key))}
            onNext={add}
          />
        ))}
      </ul>
      <Button startIcon={<AddRounded />} disabled={value.length >= maxIngredients} onClick={add}>Zutat</Button>
    </section>
  );
}
