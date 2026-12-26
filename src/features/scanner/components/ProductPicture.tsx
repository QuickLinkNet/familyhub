import { useState } from 'react';
import { categoryMeta } from '../../shopping/constants/categories';
import type { ShoppingCategory } from '../../shopping/types/shopping';
import { productPhotoUrl } from '../api/scannerApi';

interface ProductPictureProps { product?: { code: string; photoId: string | null } | null; category: ShoppingCategory }

/** Das Bild der Packung. Ohne Bild steht hier das Zeichen des Bereichs. */
export function ProductPicture({ product, category }: ProductPictureProps) {
  const [brokenId, setBrokenId] = useState<string | null>(null);
  const photoId = product?.photoId;
  const hasPhoto = Boolean(photoId) && photoId !== brokenId;
  return (
    <span className={`fh-product-picture${hasPhoto ? '' : ' is-symbol'}`} aria-hidden="true">
      {hasPhoto && product && photoId ? <img src={productPhotoUrl(product.code, photoId)} alt="" loading="lazy" onError={() => setBrokenId(photoId)} /> : categoryMeta[category].icon}
    </span>
  );
}
