import { Button } from '@mui/material';
import { BarcodeIcon } from '../../../components/atoms/BarcodeIcon';
import { firstName } from '../../../utils/callName';
import { useBasketQuantity } from '../hooks/useBasketQuantity';
import type { ScanSession } from '../hooks/useScanSession';
import { countThings } from '../utils/basket';
import { BasketRow } from './BasketRow';

interface ScanBasketProps {
  session: ScanSession;
  listName: string;
  /** Vorname für „Danke, Paul!“ */
  name: string | null;
  isAdult: boolean;
  onMore: () => void;
  onClose: () => void;
}

/** „Geschafft“: alles auf einen Blick, Mengen lassen sich noch ändern. */
export function ScanBasket({ session, listName, name, isAdult, onMore, onClose }: ScanBasketProps) {
  const { basket, mode, waiting } = session;
  const quantity = useBasketQuantity(session.setBasket);
  return (
    <div className="fh-scan-sheet">
      <header><h1>Geschafft</h1></header>
      <div className="fh-basket-head">
        <p><strong>{countThings(basket.length)}</strong>{mode === 'check' ? 'im Wagen' : `auf „${listName}“`}</p>
        {name && <em>Danke, {firstName(name)}!</em>}
      </div>
      {waiting > 0 && <p className="fh-scan-hint">{countThings(waiting)} trägt FamilyHub nach, sobald das Netz wieder da ist.</p>}
      <ul className="fh-basket">
        {basket.map(entry => <BasketRow key={entry.itemId} entry={entry} onQuantity={value => quantity.change(entry, value)} onRemove={() => quantity.remove(entry)} onRename={isAdult ? () => session.rename(entry.product) : undefined} />)}
      </ul>
      {quantity.error && <p className="fh-scan-error" role="alert">{quantity.error}</p>}
      <footer>
        <Button startIcon={<BarcodeIcon />} onClick={onMore}>Weiter</Button>
        <Button variant="contained" onClick={onClose}>Passt so</Button>
      </footer>
    </div>
  );
}
