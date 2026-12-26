import { StageDialog } from '../../../components/organisms/StageDialog';
import { useSaveProduct } from '../hooks/useProduct';
import type { Product } from '../types/scan';
import { ProductForm } from './ProductForm';

/** Ein gemerktes Produkt vom Einkaufszettel aus ändern: „Papas Kaffee“. */
export function ProductDialog({ product, onClose }: { product: Product; onClose: () => void }) {
  const save = useSaveProduct();
  return (
    <StageDialog label={`${product.name} ändern`} className="fh-scanner is-product" onClose={onClose}>
      <ProductForm task={{ code: product.code, product, answered: true }} pending={save.isPending} error={save.error} onSave={input => save.mutate({ code: product.code, ...input }, { onSuccess: onClose })} onCancel={onClose} />
    </StageDialog>
  );
}
