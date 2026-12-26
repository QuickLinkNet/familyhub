import { ButtonBase } from '@mui/material';
import type { MealRecipe } from '../../meals/types/meal';
import { DishPhoto } from './DishPhoto';

interface TieChoiceProps {
  /** Die Gerichte mit gleich vielen Stimmen. */
  leaders: MealRecipe[];
  /** Alle Karten, falls niemand etwas mochte. */
  cards: MealRecipe[];
  isAdult: boolean;
  pending: boolean;
  onChoose: (recipeId: string) => void;
}

/** Gleichstand oder gar kein Ja: Dann entscheidet ein Elternteil. */
export function TieChoice({ leaders, cards, isAdult, pending, onChoose }: TieChoiceProps) {
  const tied = leaders.length > 0;
  return (
    <div className="fh-tie">
      <h1>{tied ? 'Gleichstand!' : 'Kein einziges Ja'}</h1>
      <p>{isAdult ? 'Du hast das letzte Wort. Tippe an, was es gibt.' : 'Jetzt entscheidet ein Elternteil.'}</p>
      <ul>
        {(tied ? leaders : cards).map(recipe => (
          <li key={recipe.id}>
            <ButtonBase className="fh-tie-dish" disabled={!isAdult || pending} onClick={() => onChoose(recipe.id)}><DishPhoto recipe={recipe} /><b>{recipe.title}</b></ButtonBase>
          </li>
        ))}
      </ul>
    </div>
  );
}
