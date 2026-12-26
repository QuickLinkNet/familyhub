import { CheckControl } from '../../../components/atoms/CheckControl';
import { scaleQuantity } from '../../meals/utils/quantity';
import { categoryMeta } from '../../shopping/constants/categories';
import type { CaughtIngredient } from '../types/catch';
import type { ShelfGroup } from '../utils/groupByShelf';

interface CaughtShelfProps {
  group: ShelfGroup<CaughtIngredient>;
  picked: ReadonlySet<number>;
  /** Gewählte Portionen geteilt durch die des Rezepts. */
  factor: number;
  onToggle: (index: number) => void;
}

/** Ein Regal im Laden. Haken heißt: kommt auf den Einkauf. */
export function CaughtShelf({ group: { shelf, entries }, picked, factor, onToggle }: CaughtShelfProps) {
  return (
    <section className="fh-catch-shelf">
      <h4><i aria-hidden="true">{categoryMeta[shelf].icon}</i>{categoryMeta[shelf].label}</h4>
      <ul>
        {entries.map(({ item, index }) => (
          <li key={index} className={picked.has(index) ? undefined : 'is-home'}>
            <CheckControl checked={picked.has(index)} label={`${item.name} einkaufen`} onChange={() => onToggle(index)} />
            <b>{scaleQuantity(item.quantity, factor)}</b>
            <span>{item.name}{!picked.has(index) && <small>habt ihr {item.atHome ? 'meist ' : ''}da</small>}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
