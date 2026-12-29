import { Button } from '@mui/material';
import { useMemo, useState } from 'react';
import { ChoiceChips } from '../../../../components/molecules/ChoiceChips';
import { UndoToast } from '../../../../components/molecules/UndoToast';
import { useActionFeedback } from '../../../../hooks/useActionFeedback';
import type { Career, CareerStore } from '../career/careerStore';
import type { Who } from '../golfer/looks';
import type { Act } from '../golfer/preview';
import { PIECES, SLOTS, type Slot } from '../golfer/wardrobe';
import { ITEMS, type ItemId } from '../model/items';
import { Coins } from './Coins';
import { FigureStage } from './FigureStage';
import { PieceTile } from './PieceTile';

type Shelf = Slot | 'items';
const SHELVES: { value: Shelf; label: string }[] = [{ value: 'items', label: 'Helfer' }, ...(Object.keys(SLOTS) as Slot[]).map(value => ({ value, label: SLOTS[value].label }))];
/** In diesen Regalen zeigt sich die Figur in Bewegung. */
const ACTS: Partial<Record<Shelf, Act>> = { swing: 'swing', joy: 'joy', pet: 'pet' };
/** Steht für das, was allen gehört. */
const FREE = 'free';

/** Laden und Umkleide in einem: antippen zieht es zur Probe an, gekauft wird erst mit dem Knopf. */
export function GolfShop({ who, career, store }: { who: Who; career: Career; store: CareerStore }) {
  const feedback = useActionFeedback();
  const [shelf, setShelf] = useState<Shelf>('hat');
  const [tried, setTried] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const { coins, items, owned, worn, shop } = career;
  const slot = shelf === 'items' ? null : shelf, free = slot && SLOTS[slot].free, current = slot && (worn[slot] ?? (free ? FREE : null));
  /** Was die Figur gerade trägt, mit dem Stück zur Probe. */
  const wear = useMemo(() => (slot && tried ? { ...worn, [slot]: tried === FREE ? undefined : tried } : worn), [slot, tried, worn]);
  const run = async (work: () => Promise<void>, success: string) => {
    setBusy(true);
    await feedback.run(work, { success, failure: 'Das hat nicht geklappt. Bist du mit dem Internet verbunden?' });
    setBusy(false);
  };
  const price = (id: string) => shop.find(entry => entry.id === id)?.price ?? 0;
  const buyLabel = (id: string) => (coins < price(id) ? <>Es fehlen <Coins amount={price(id) - coins} /></> : <>Kaufen <Coins amount={price(id)} /></>);

  /** Kaufen, anziehen oder ausziehen: immer genau ein Knopf für das, was gerade anprobiert wird. */
  const action = () => {
    if (!tried) return <p className="fh-lobby-hint">Tippe etwas an, um es anzuprobieren.</p>;
    if (tried !== FREE && !owned.includes(tried)) return <Button variant="contained" size="large" disabled={busy || coins < price(tried)} onClick={() => void run(() => store.buy(tried), `${PIECES[tried].name}: gehört jetzt dir!`)}>{buyLabel(tried)}</Button>;
    if (current !== tried) return <Button variant="contained" size="large" disabled={busy} onClick={() => void run(() => store.wear(wear), free ? 'Ausgewählt!' : 'Sitzt perfekt.')}>{free ? 'Auswählen' : 'Anziehen'}</Button>;
    if (free) return <p className="fh-lobby-hint">Damit gehst du gerade auf die Bahn.</p>;
    return <Button variant="outlined" size="large" disabled={busy} onClick={() => void run(async () => { await store.wear({ ...worn, [slot!]: undefined }); setTried(null); }, 'Ausgezogen.')}>Ausziehen</Button>;
  };

  return (
    <section className="golf-shop" aria-label="Laden und Umkleide">
      <div className="golf-shop-figure">
        <FigureStage who={who} wear={wear} act={ACTS[shelf]} />
        <Coins amount={coins} />
      </div>
      <div className="golf-shop-shelf">
        <ChoiceChips label="Regal" options={SHELVES} value={shelf} onChange={next => { setShelf(next); setTried(null); }} />
        {shelf === 'items' ? (
          <ul className="golf-shop-items">
            {(Object.keys(ITEMS) as ItemId[]).map(id => (
              <li key={id}>
                <i aria-hidden="true">{ITEMS[id].icon}</i>
                <p><strong>{ITEMS[id].name}</strong><small>{ITEMS[id].hint}</small><small>Im Beutel: {items[id] ?? 0}</small></p>
                <Button variant="outlined" aria-label={`${ITEMS[id].name} für ${price(id)} Münzen kaufen`} disabled={busy || coins < price(id)} onClick={() => void run(() => store.buy(id), `${ITEMS[id].name} liegt im Beutel.`)}><Coins amount={price(id)} /></Button>
              </li>
            ))}
          </ul>
        ) : <>
          <div className="golf-pieces" role="group" aria-label={SLOTS[slot!].label}>
            {free && <PieceTile piece={free} pressed={(tried ?? current) === FREE} onTry={() => setTried(FREE)}><small>{current === FREE ? 'Ausgewählt' : 'Gehört allen'}</small></PieceTile>}
            {Object.entries(PIECES).filter(([, piece]) => piece.slot === slot).map(([id, piece]) => (
              <PieceTile key={id} piece={piece} pressed={(tried ?? current) === id} onTry={() => setTried(id)}>
                {current === id ? <small>{free ? 'Ausgewählt' : 'Angezogen'}</small> : owned.includes(id) ? <small>Gehört dir</small> : <Coins amount={price(id)} />}
              </PieceTile>
            ))}
          </div>
          {action()}
        </>}
      </div>
      <UndoToast message={feedback.message} error={feedback.isError} />
    </section>
  );
}
