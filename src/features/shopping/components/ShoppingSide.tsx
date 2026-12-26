import { useAuthSession } from '../../auth/hooks/useAuth';
import { FrequentProducts } from '../../scanner/components/FrequentProducts';
import { LiveScanCard } from '../../scanner/components/LiveScanCard';
import { useScannerOverview } from '../../scanner/hooks/useScanner';
import type { ShoppingList } from '../types/shopping';
import { ShoppingListCard } from './ShoppingListCard';

interface ShoppingSideProps { list: ShoppingList; canManage: boolean; onDelete: () => void }

/** Rechte Spalte: wer gerade scannt, was oft leer geht und der Stand der Liste. */
export function ShoppingSide({ list, canManage, onDelete }: ShoppingSideProps) {
  const overview = useScannerOverview().data;
  const viewerId = useAuthSession().data?.user?.id;
  return (
    <div className="fh-shopping-side">
      <LiveScanCard live={overview?.live ?? null} viewerId={viewerId} />
      <FrequentProducts products={overview?.frequent ?? []} listId={list.id} />
      <ShoppingListCard list={list} canManage={canManage} onDelete={onDelete} />
    </div>
  );
}
