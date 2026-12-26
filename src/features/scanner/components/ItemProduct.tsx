import { Button } from '@mui/material';
import { useState } from 'react';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import type { ShoppingItem } from '../../shopping/types/shopping';
import { productDetail } from '../utils/notice';
import { ProductDialog } from './ProductDialog';
import { ProductPicture } from './ProductPicture';

/** Beim Bearbeiten eines Artikels: Welches Produkt steckt dahinter? Eltern ändern es für die ganze Familie. */
export function ItemProduct({ item: { product, name, category } }: { item: ShoppingItem }) {
  const { isAdult } = useCurrentUser();
  const [isOpen, setIsOpen] = useState(false);
  if (!product) return null;
  return (
    <div className="fh-item-product">
      <ProductPicture product={product} category={category} />
      <span><b>{productDetail(product) ?? name}</b><small>Beim Scannen gemerkt</small></span>
      {isAdult && <Button onClick={() => setIsOpen(true)}>Produkt ändern</Button>}
      {isOpen && <ProductDialog product={{ ...product, name, category }} onClose={() => setIsOpen(false)} />}
    </div>
  );
}
