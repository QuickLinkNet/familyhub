import { PriorityHighRounded } from '@mui/icons-material';
import { ButtonBase } from '@mui/material';
import { BarcodeIcon } from '../../../components/atoms/BarcodeIcon';
import { CheckControl } from '../../../components/atoms/CheckControl';
import type { PaletteAccent } from '../../../theme/paletteAccent';
import { ProductPicture } from '../../scanner/components/ProductPicture';
import { useToggleShoppingItem } from '../hooks/useShopping';
import type { ShoppingItem } from '../types/shopping';
import { itemDetail, itemLabel } from '../utils/shoppingPresentation';

interface ShoppingItemRowProps {
  item: ShoppingItem;
  accent: PaletteAccent;
  /** Ohne `onOpen` lässt sich die Zeile nur abhaken, zum Beispiel im Wagen. */
  onOpen?: () => void;
  onToggled: (item: ShoppingItem) => void;
  onToggleError: (cause: unknown) => void;
}

/** Bild, Name und Haken. Antippen öffnet den Artikel. */
export function ShoppingItemRow({ item, accent, onOpen, onToggled, onToggleError }: ShoppingItemRowProps) {
  const toggle = useToggleShoppingItem();
  const detail = itemDetail(item);
  const content = (
    <>
      <ProductPicture product={item.product} category={item.category} />
      <span className="fh-shopping-item-text">
        <b>{item.name}{item.isUrgent && !item.isChecked && <em><PriorityHighRounded /> Dringend</em>}</b>
        <small>{item.product && <BarcodeIcon />}<span>{detail}</span></small>
      </span>
    </>
  );
  return (
    <div className={`fh-shopping-item-row${item.isChecked ? ' is-done' : ''}${item.isUrgent && !item.isChecked ? ' is-urgent' : ''}`} style={accent.css}>
      {onOpen ? <ButtonBase className="fh-shopping-item-open" aria-label={`${itemLabel(item)}, bearbeiten`} onClick={onOpen}>{content}</ButtonBase> : <div className="fh-shopping-item-open" title={detail}>{content}</div>}
      <CheckControl round checked={item.isChecked} disabled={toggle.isPending} label={item.isChecked ? `${item.name} wieder öffnen` : `${item.name} abhaken`} onChange={() => toggle.mutate(item.id, { onSuccess: () => onToggled(item), onError: onToggleError })} />
    </div>
  );
}
