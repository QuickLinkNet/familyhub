import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import type { KeptRecipe } from '../hooks/useCaughtRecipe';
import { useRecipeCatch } from '../hooks/useRecipeCatch';
import { CatchLinkField } from './CatchLinkField';
import { CatchTextForm } from './CatchTextForm';
import { CatchTips } from './CatchTips';
import { CaughtRecipeView, type KeptFor } from './CaughtRecipeView';
import { Horseshoe } from './Horseshoe';

interface CatchDialogProps {
  /** Geteilter Link oder leer. */
  initial: string;
  onClose: () => void;
  /** Der Link steht schon im Regal. */
  onExisting: (recipeId: string) => void;
  onKept: (kept: KeptRecipe, next: KeptFor) => void;
}

/** Rezept-Magnet: Link rein, Rezept da. */
export function CatchDialog({ initial, onClose, onExisting, onKept }: CatchDialogProps) {
  const magnet = useRecipeCatch(initial, onExisting);
  const { recipe, isCatching, error } = magnet;
  return (
    <ResponsiveDialog
      open
      className={`fh-catch${recipe ? ' is-caught' : ''}`}
      width={recipe ? 1420 : 860}
      eyebrow="Rezept-Magnet"
      title={<>Link rein, <em>Rezept da!</em></>}
      onClose={onClose}
      error={error}
    >
      <Horseshoe pulling={isCatching} />
      <CatchLinkField value={magnet.link} state={recipe ? 'caught' : isCatching ? 'catching' : error ? 'failed' : 'idle'} onChange={magnet.changeLink} />
      {recipe
        ? <CaughtRecipeView key={recipe.sourceUrl ?? recipe.photoToken ?? 'text'} recipe={recipe} onKept={onKept} />
        : magnet.showText
          ? <CatchTextForm pending={isCatching} onRead={magnet.readText} />
          : !isCatching && <CatchTips onText={magnet.openText} />}
    </ResponsiveDialog>
  );
}
