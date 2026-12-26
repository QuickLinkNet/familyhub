import { useMutation } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { ApiError } from '../../../services/apiClient';
import { errorMessage } from '../../../utils/errorMessage';
import { previewRecipe } from '../api/magnetApi';
import { looksLikeRecipeLink, onlyLink } from '../utils/links';

/** Kurz warten, damit beim Tippen nicht jeder Buchstabe eine Anfrage auslöst. */
const pauseMs = 450;
const textHelps = ['RECIPE_SITE_CLOSED', 'RECIPE_NOT_FOUND', 'WEB_PAGE_FAILED'];

/** Link rein, Rezept da: Sobald ein Link im Feld steht, geht das Fangen von selbst los. */
export function useRecipeCatch(initial: string, onExisting: (recipeId: string) => void) {
  const [link, setLink] = useState(() => onlyLink(initial));
  const [wantsText, setWantsText] = useState(false);
  const caught = useMutation({ mutationFn: previewRecipe });
  const existing = useRef(onExisting);
  existing.current = onExisting;

  const { mutate, reset } = caught;
  useEffect(() => {
    if (!looksLikeRecipeLink(link)) return undefined;
    const timer = window.setTimeout(() => mutate({ url: link }, { onSuccess: result => { if (result.existingRecipeId) existing.current(result.existingRecipeId); } }), pauseMs);
    return () => window.clearTimeout(timer);
  }, [link, mutate]);

  const failure = caught.error instanceof ApiError ? caught.error.code : null;
  return {
    link,
    changeLink: (value: string) => { reset(); setLink(onlyLink(value)); },
    readText: (text: string) => mutate({ text }),
    recipe: caught.data?.recipe ?? null,
    isCatching: caught.isPending || Boolean(caught.data?.existingRecipeId),
    error: caught.isError ? errorMessage(caught.error, 'Das Rezept konnte nicht gefangen werden.') : null,
    showText: wantsText || (failure !== null && textHelps.includes(failure)),
    openText: () => setWantsText(true),
  };
}
