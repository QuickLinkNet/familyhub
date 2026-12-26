import { ButtonBase } from '@mui/material';
import { CountStepper } from '../../../components/molecules/CountStepper';
import type { BasketEntry } from '../types/scan';
import { wasListed } from '../utils/basket';
import { productDetail } from '../utils/notice';
import { countable } from '../utils/quantity';
import { ProductPicture } from './ProductPicture';

interface BasketRowProps {
  entry: BasketEntry;
  onQuantity: (quantity: string) => void;
  onRemove: () => void;
  /** Nur Eltern ändern, wie ein Produkt heißt. */
  onRename?: () => void;
}

export function BasketRow({ entry, onQuantity, onRemove, onRename }: BasketRowProps) {
  const { product, quantity, result } = entry;
  const amount = countable(quantity);
  const content = (
    <>
      <ProductPicture product={product} category={product.category} />
      <span><b>{product.name}</b><small className={wasListed(entry) ? 'is-listed' : undefined}>{wasListed(entry) ? 'stand schon drauf' : result === 'checked' ? 'im Wagen' : productDetail(product) ?? 'neu gemerkt'}</small></span>
    </>
  );
  return (
    <li>
      {onRename ? <ButtonBase aria-label={`${product.name} ändern`} onClick={onRename}>{content}</ButtonBase> : <div>{content}</div>}
      {result === 'checked' || !amount ? <b className="fh-basket-amount">{quantity}</b> : <CountStepper label={product.name} value={amount.count} onChange={count => onQuantity(`${count} ${amount.unit}`)} onRemove={onRemove} />}
    </li>
  );
}
