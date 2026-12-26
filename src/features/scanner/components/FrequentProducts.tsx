import { AddRounded } from '@mui/icons-material';
import { ButtonBase } from '@mui/material';
import { DeferredToast } from '../../../components/molecules/DeferredToast';
import { useQuickAddProduct } from '../hooks/useQuickAddProduct';
import type { Product } from '../types/scan';
import { ProductPicture } from './ProductPicture';

/** „Geht bei euch oft leer“: aufschreiben, ohne die Packung zu suchen. Unter drei Produkten schickt der Server keine. */
export function FrequentProducts({ products, listId }: { products: Product[]; listId: string }) {
  const { add, pendingCode, added } = useQuickAddProduct(listId);
  return (
    <>
      {products.length > 0 && (
        <section className="fh-frequent" aria-labelledby="frequent-title">
          <h2 id="frequent-title">Geht bei euch oft leer</h2>
          <p>Antippen genügt, ganz ohne Packung.</p>
          <ul>
            {products.map(product => (
              <li key={product.code}>
                <ButtonBase disabled={pendingCode !== null} aria-label={`${product.name} aufschreiben`} onClick={() => add(product)}>
                  <ProductPicture product={product} category={product.category} />
                  <span>{product.name}</span>
                  <i aria-hidden="true"><AddRounded /></i>
                </ButtonBase>
              </li>
            ))}
          </ul>
        </section>
      )}
      <DeferredToast deferred={added} message={added.pending && `${added.pending.product.name} steht auf der Liste`} />
    </>
  );
}
