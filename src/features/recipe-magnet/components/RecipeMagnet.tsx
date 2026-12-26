import { UndoToast } from '../../../components/molecules/UndoToast';
import { useTimedMessage } from '../../../hooks/useTimedMessage';
import type { MealRecipe } from '../../meals/types/meal';
import type { KeptRecipe } from '../hooks/useCaughtRecipe';
import type { SharedRecipeLink } from '../hooks/useSharedRecipeLink';
import { CatchDialog } from './CatchDialog';
import type { KeptFor } from './CaughtRecipeView';

interface RecipeMagnetProps {
  shared: SharedRecipeLink;
  recipes: MealRecipe[];
  onView: (recipe: MealRecipe) => void;
  onPlan: (recipe: MealRecipe) => void;
  onShopping: (kept: KeptRecipe) => void;
}

/** Fangen und danach dort weitermachen, wo die Familie hinwill: Regal, Essensplan oder Einkauf. */
export function RecipeMagnet({ shared: { link, close }, recipes, onView, onPlan, onShopping }: RecipeMagnetProps) {
  const [note, setNote] = useTimedMessage();
  const showExisting = (recipeId: string) => {
    const known = recipes.find(recipe => recipe.id === recipeId);
    close();
    setNote('Das Rezept habt ihr schon im Regal.');
    if (known) onView(known);
  };
  const goOn = (kept: KeptRecipe, next: KeptFor) => {
    close();
    setNote(`„${kept.recipe.title}“ steht im Regal.`);
    if (next === 'plan') onPlan(kept.recipe);
    if (next === 'shopping') onShopping(kept);
  };
  return (
    <>
      {link !== null && <CatchDialog initial={link} onClose={close} onExisting={showExisting} onKept={goOn} />}
      <UndoToast message={note} />
    </>
  );
}
