import { Button } from '@mui/material';
import { useState } from 'react';
import { ConfirmDialog } from '../../../components/organisms/ConfirmDialog';
import { useForgetProduct } from '../hooks/useProduct';
import type { Product } from '../types/scan';
import { OpenFoodFactsNote } from './OpenFoodFactsNote';

/** Ein falsch gemerktes Produkt wieder vergessen. Beim nächsten Scan fragt FamilyHub neu. */
export function ForgetProduct({ product, onForgotten }: { product: Product; onForgotten: () => void }) {
  const [asks, setAsks] = useState(false);
  const forget = useForgetProduct();
  return (
    <>
      {product.source === 'openfoodfacts' && <OpenFoodFactsNote code={product.code} />}
      <Button className="fh-product-forget" color="error" onClick={() => setAsks(true)}>Produkt vergessen</Button>
      {asks && <ConfirmDialog eyebrow="Scanner" title={`„${product.name}“ vergessen?`} text="Name und Bild sind dann weg. Auf der Liste bleibt es stehen. Beim nächsten Scan fragt FamilyHub neu." confirmLabel={forget.isError ? 'Noch einmal' : 'Vergessen'} pending={forget.isPending} onConfirm={() => forget.mutate(product.code, { onSuccess: onForgotten })} onClose={() => setAsks(false)} />}
    </>
  );
}
