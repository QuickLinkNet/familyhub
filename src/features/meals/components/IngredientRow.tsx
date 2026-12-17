import { DeleteOutlineRounded } from '@mui/icons-material';
import { IconButton, MenuItem, TextField } from '@mui/material';
import { categoryMeta, shoppingCategories } from '../../shopping/constants/categories';
import type { ShoppingCategory } from '../../shopping/types/shopping';
import { maxQuantityLength, noUnit, units } from '../utils/quantity';
import type { IngredientDraft } from '../utils/recipeDraft';
import { shelfFor } from '../utils/shelves';
import { TileSelect } from './TileSelect';

interface IngredientRowProps {
  ingredient: IngredientDraft;
  number: number;
  autoFocus: boolean;
  onChange: (patch: Partial<IngredientDraft>) => void;
  onRemove: () => void;
  /** Eingabetaste im Feld „Zutat“. */
  onNext: () => void;
}

/** Menge, Einheit, Zutat und wo sie im Laden steht. */
export function IngredientRow({ ingredient, number, autoFocus, onChange, onRemove, onNext }: IngredientRowProps) {
  const { name, amount, unit, category, fixed } = ingredient;
  const described = name.trim() || `Zutat ${number}`;
  return (
    <li className="fh-ingredient">
      <TextField className="is-amount" autoFocus={autoFocus} value={amount} placeholder="Menge" onChange={event => onChange({ amount: event.target.value })} slotProps={{ htmlInput: { 'aria-label': `Menge für ${described}`, maxLength: maxQuantityLength - (unit === noUnit ? 0 : unit.length + 1) } }} />
      <TileSelect className="is-unit" label={`Einheit für ${described}`} value={unit} onChange={next => onChange({ unit: next })}>
        {units.map(item => <MenuItem key={item} value={item}>{item}</MenuItem>)}
      </TileSelect>
      <TextField
        className="is-name"
        value={name}
        placeholder="Zutat"
        onChange={event => onChange({ name: event.target.value, ...(fixed ? {} : { category: shelfFor(event.target.value) }) })}
        onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); onNext(); } }}
        slotProps={{ htmlInput: { 'aria-label': `Zutat ${number}`, maxLength: 100 } }}
      />
      <TileSelect wide className="is-shelf" label={`Im Laden für ${described}`} value={category} onChange={next => onChange({ category: next as ShoppingCategory, fixed: true })} display={<><i data-shelf={category} /><span>{categoryMeta[category].label}</span></>}>
        {shoppingCategories.map(item => <MenuItem key={item} value={item}><i data-shelf={item} />{categoryMeta[item].label}</MenuItem>)}
      </TileSelect>
      <IconButton aria-label={`${described} entfernen`} onClick={onRemove}><DeleteOutlineRounded /></IconButton>
    </li>
  );
}
