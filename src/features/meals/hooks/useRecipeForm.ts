import { useState } from 'react';
import { errorMessage } from '../../../utils/errorMessage';
import type { MealRecipe } from '../types/meal';
import { recipePhotoUrl } from '../api/mealApi';
import { toDraft, toInput, type RecipeDraft } from '../utils/recipeDraft';
import { useSaveRecipe, useSaveRecipePhoto } from './useMeals';
import { usePhotoDraft } from '../../../hooks/usePhotoDraft';

/** Erst das Gericht, dann das Foto. Klappt nur das Foto nicht, bleibt das Gericht gespeichert. */
export function useRecipeForm(recipe: MealRecipe | undefined, onSaved: () => void) {
  const save = useSaveRecipe();
  const savePhoto = useSaveRecipePhoto();
  const [draft, setDraft] = useState<RecipeDraft>(() => toDraft(recipe));
  const [savedId, setSavedId] = useState(recipe?.id);
  const [error, setError] = useState<string | null>(null);
  const [photoFailed, setPhotoFailed] = useState(false);
  const photo = usePhotoDraft(recipe ? recipePhotoUrl(recipe) : null);

  const submit = async () => {
    setError(null);
    setPhotoFailed(false);
    let id = savedId;
    try {
      id = await save.mutateAsync({ id, recipe: toInput(draft) });
      setSavedId(id);
    } catch (cause) {
      setError(errorMessage(cause, 'Das Gericht konnte nicht gespeichert werden.'));
      return;
    }
    try {
      if (photo.blob || photo.removed) await savePhoto.mutateAsync({ id, photo: photo.blob });
      onSaved();
    } catch (cause) {
      setPhotoFailed(true);
      setError(`Das Gericht ist gespeichert, das Foto nicht. ${errorMessage(cause, 'Prüfe deine Internetverbindung.')}`);
    }
  };
  return {
    draft,
    change: (patch: Partial<RecipeDraft>) => setDraft(current => ({ ...current, ...patch })),
    photo,
    error,
    photoFailed,
    pending: save.isPending || savePhoto.isPending,
    valid: draft.title.trim().length >= 2 && !photo.busy,
    submit: () => void submit(),
  };
}
