import { Button } from '@mui/material';
import type { BasketEntry } from '../types/scan';
import { countThings } from '../utils/basket';
import { ProductPicture } from './ProductPicture';

/** Unten im Bild: die letzten drei Sachen und „Fertig“. */
export function ScanTray({ basket, waiting, hint, onDone }: { basket: BasketEntry[]; waiting: number; hint: string; onDone: () => void }) {
  return (
    <div className="fh-scan-tray">
      {basket.length > 0 && <span className="fh-scan-tray-pictures">{basket.slice(0, 3).reverse().map(({ itemId, product }) => <ProductPicture key={itemId} product={product} category={product.category} />)}</span>}
      <p>{basket.length > 0 && <b>{countThings(basket.length)}</b>}{waiting > 0 && <span>{waiting} ohne Netz gemerkt</span>}{basket.length + waiting === 0 && <span>{hint}</span>}</p>
      <Button onClick={onDone}>Fertig</Button>
    </div>
  );
}
