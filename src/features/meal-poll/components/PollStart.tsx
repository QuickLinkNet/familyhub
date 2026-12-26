import { RestaurantRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useState } from 'react';
import { ChoiceChips } from '../../../components/molecules/ChoiceChips';
import { SwitchRow } from '../../../components/molecules/SwitchRow';
import { MealTypeIcon } from '../../meals/components/MealTypeIcon';
import { mealMeta } from '../../meals/constants/meals';
import type { ShoppingList } from '../../shopping/types/shopping';
import type { MealSlot, PollStartInput } from '../types/poll';
import { dayTitle, suggestedSlot } from '../utils/slots';

interface PollStartProps {
  slots: MealSlot[];
  lists: ShoppingList[];
  now: Date;
  pending: boolean;
  error: string | null;
  onStart: (input: PollStartInput) => void;
}

/** Ein Elternteil sucht eine freie Mahlzeit aus, dann bekommen alle Bescheid. */
export function PollStart({ slots, lists, now, pending, error, onStart }: PollStartProps) {
  const [chosen, setChosen] = useState<MealSlot | undefined>(undefined);
  const [shopping, setShopping] = useState(true);
  const [listId, setListId] = useState(lists[0]?.id ?? '');
  const slot = slots.find(free => free.date === chosen?.date && free.mealType === chosen.mealType) ?? suggestedSlot(slots);
  if (!slot) return <div className="fh-table-card"><h2>Alles verplant!</h2><p>In den nächsten Tagen ist keine Mahlzeit mehr frei.</p></div>;
  const days = [...new Set(slots.map(free => free.date))];
  const meals = slots.filter(free => free.date === slot.date);
  const chooseDay = (date: string) => setChosen(slots.find(free => free.date === date && free.mealType === slot.mealType) ?? slots.find(free => free.date === date));
  return (
    <div className="fh-table-card is-start">
      <h2>Was essen wir?</h2>
      <p>Alle wischen am eigenen Gerät, auch die Kinder. Das beliebteste Gericht kommt in den Essensplan.</p>
      <ChoiceChips label="Für welchen Tag?" value={slot.date} onChange={chooseDay} options={days.map(date => ({ value: date, label: dayTitle(date, now) }))} />
      <ChoiceChips label="Für welche Mahlzeit?" value={slot.mealType} onChange={mealType => setChosen({ date: slot.date, mealType })} options={meals.map(({ mealType }) => ({ value: mealType, label: mealMeta[mealType].label, icon: <MealTypeIcon type={mealType} /> }))} />
      {lists.length > 0 && <SwitchRow title="Zutaten gleich auf die Einkaufsliste" note="Was ihr meist da habt, bleibt weg" checked={shopping} onChange={setShopping} />}
      {shopping && lists.length > 1 && <ChoiceChips label="Auf welche Liste?" value={listId} onChange={setListId} options={lists.map(list => ({ value: list.id, label: `${list.icon} ${list.name}` }))} />}
      {error && <p className="is-error" role="alert">{error}</p>}
      <Button variant="contained" startIcon={<RestaurantRounded />} disabled={pending} onClick={() => onStart({ ...slot, listId: shopping && listId ? listId : null })}>{pending ? 'Karten werden gemischt …' : 'Los geht’s'}</Button>
    </div>
  );
}
