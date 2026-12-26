import type { MealRecipe } from '../../meals/types/meal';
import { plate } from '../../meals/utils/plate';
import { useState, type CSSProperties } from 'react';

/** Das Gericht formatfüllend: Foto oder sein Symbol auf der eigenen Farbe. */
export function DishPhoto({ recipe }: { recipe: MealRecipe }) {
  const { icon, color, photo } = plate(recipe);
  const [broken, setBroken] = useState<string | null>(null);
  return (
    <span className="fh-dish-photo" style={{ '--fh-meal-color': color } as CSSProperties} aria-hidden="true">
      {photo && photo !== broken ? <img src={photo} alt="" draggable={false} onError={() => setBroken(photo)} /> : <i>{icon}</i>}
    </span>
  );
}
