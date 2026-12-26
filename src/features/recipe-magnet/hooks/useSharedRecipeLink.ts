import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';

/** So heißen die Felder im `share_target` des Manifests. Android legt den Link meist in `text` ab. */
const fields = ['url', 'text', 'title'] as const;

/** Ist der Magnet offen, und mit welchem Link? Geteilte Seiten kommen über die Adresse herein. */
export function useSharedRecipeLink(allowed: boolean) {
  const [params, setParams] = useSearchParams();
  const [opened, setOpened] = useState(false);
  const shared = fields.map(field => params.get(field)).filter(Boolean).join(' ');
  return {
    link: allowed && (opened || shared) ? shared : null,
    open: () => setOpened(true),
    close: () => {
      setOpened(false);
      if (shared) setParams(current => { fields.forEach(field => current.delete(field)); return current; }, { replace: true });
    },
  };
}

export type SharedRecipeLink = ReturnType<typeof useSharedRecipeLink>;
