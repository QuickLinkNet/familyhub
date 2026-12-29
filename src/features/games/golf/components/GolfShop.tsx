import { Button } from '@mui/material';
import { useState, type CSSProperties } from 'react';
import { ChoiceChips } from '../../../../components/molecules/ChoiceChips';
import { UndoToast } from '../../../../components/molecules/UndoToast';
import { useActionFeedback } from '../../../../hooks/useActionFeedback';
import type { Career, CareerStore } from '../career/careerStore';
import type { Who } from '../golfer/looks';
import { PIECES, SLOTS, type Slot } from '../golfer/wardrobe';
import { ITEMS, type ItemId } from '../model/items';
import { Coins } from './Coins';
import { FigureStage } from './FigureStage';

type Shelf = Slot | 'items';
const SHELVES: { value: Shelf; label: string }[] = [{ value: 'items', label: 'Helfer' }, ...(Object.keys(SLOTS) as Slot[]).map(value => ({ value, label: SLOTS[value] }))];

/** Laden und Umkleide in einem: antippen zieht es zur Probe an, gekauft wird erst mit dem Knopf. */
export function GolfShop({ who, career, store }: { who: Who; career: Career; store: CareerStore }) {
  const feedback = useActionFeedback();
  const [shelf, setShelf] = useState<Shelf>('hat');
  const [tried, setTried] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const { coins, items, owned, worn, shop } = career;
  const piece = tried ? PIECES[tried] : null;
  const run = async (work: () => Promise<void>, success: string) => {
    setBusy(true);
    await feedback.run(work, { success, failure: 'Das hat nicht geklappt. Bist du mit dem Internet verbunden?' });
    setBusy(false);
  };
  const price = (id: string) => shop.find(entry => entry.id === id)?.price ?? 0;
  const buyLabel = (id: string) => (coins < price(id) ? <>Es fehlen <Coins amount={price(id) - coins} /></> : <>Kaufen <Coins amount={price(id)} /></>);

  return (
    <section className="golf-shop" aria-label="Laden und Umkleide">
      <div className="golf-shop-figure">
        <FigureStage who={who} wear={piece ? { ...worn, [piece.slot]: tried } : worn} />
        <Coins amount={coins} />
      </div>
      <div className="golf-shop-shelf">
        <ChoiceChips scroll label="Regal" options={SHELVES} value={shelf} onChange={next => { setShelf(next); setTried(null); }} />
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
          <div className="golf-pieces" role="group" aria-label={SLOTS[shelf]}>
            {Object.entries(PIECES).filter(([, { slot }]) => slot === shelf).map(([id, { name, tones }]) => (
              <button key={id} type="button" aria-pressed={(tried ?? worn[shelf]) === id} onClick={() => setTried(id)}>
                <i aria-hidden="true" style={{ '--a': tones[0], '--b': tones[1] } as CSSProperties} />
                <strong>{name}</strong>
                {worn[shelf] === id ? <small>Angezogen</small> : owned.includes(id) ? <small>Gehört dir</small> : <Coins amount={price(id)} />}
              </button>
            ))}
          </div>
          {tried && !owned.includes(tried) && <Button variant="contained" size="large" disabled={busy || coins < price(tried)} onClick={() => void run(() => store.buy(tried), `${PIECES[tried].name}: gehört jetzt dir!`)}>{buyLabel(tried)}</Button>}
          {tried && owned.includes(tried) && (worn[shelf] === tried
            ? <Button variant="outlined" size="large" disabled={busy} onClick={() => void run(async () => { await store.wear({ ...worn, [shelf]: undefined }); setTried(null); }, 'Ausgezogen.')}>Ausziehen</Button>
            : <Button variant="contained" size="large" disabled={busy} onClick={() => void run(() => store.wear({ ...worn, [shelf]: tried }), 'Sitzt perfekt.')}>Anziehen</Button>)}
          {!tried && <p className="fh-lobby-hint">Tippe etwas an, um es anzuprobieren.</p>}
        </>}
      </div>
      <UndoToast message={feedback.message} error={feedback.isError} />
    </section>
  );
}
