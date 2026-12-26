import { useState } from 'react';
import { StageDialog } from '../../../components/organisms/StageDialog';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import type { ShoppingList } from '../../shopping/types/shopping';
import { useScanSession } from '../hooks/useScanSession';
import { ProductForm } from './ProductForm';
import { ScanBasket } from './ScanBasket';
import { ScanCamera } from './ScanCamera';

interface ScannerDialogProps {
  lists: ShoppingList[];
  list: ShoppingList;
  onList: (id: string) => void;
  onClose: () => void;
}

/** Leer? Piep! Kamera, neues Produkt und „Geschafft“ in einem Fenster. */
export function ScannerDialog({ lists, list, onList, onClose }: ScannerDialogProps) {
  const { user, isAdult } = useCurrentUser();
  const session = useScanSession(list);
  const [isDone, setIsDone] = useState(false);
  const { naming, basket, name } = session;
  const view = naming ? 'product' : isDone ? 'basket' : 'camera';
  const close = () => { if (naming) name.cancel(naming); else onClose(); };
  return (
    <StageDialog label="Leer? Piep! Strichcode-Scanner" className={`fh-scanner is-${view}`} onClose={close}>
      {naming && <ProductForm key={naming.code} task={naming} pending={name.isPending} error={name.error} onSave={input => void name.run(naming, input).catch(() => undefined)} onCancel={() => name.cancel(naming)} />}
      {view === 'basket' && <ScanBasket session={session} listName={list.name} name={user?.name ?? null} isAdult={isAdult} onMore={() => setIsDone(false)} onClose={onClose} />}
      {view === 'camera' && <ScanCamera session={session} lists={lists} list={list} onList={onList} onDone={() => (basket.length > 0 ? setIsDone(true) : onClose())} />}
    </StageDialog>
  );
}
