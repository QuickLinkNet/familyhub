import { CleaningServicesRounded, ExpandMoreRounded, ShoppingBagOutlined } from '@mui/icons-material';
import { Button, useMediaQuery, useTheme } from '@mui/material';
import { useState } from 'react';
import type { PaletteAccent } from '../../../theme/paletteAccent';
import type { ShoppingItem } from '../types/shopping';
import { ShoppingItemRow } from './ShoppingItemRow';

interface ShoppingCartPanelProps {
  items: ShoppingItem[];
  accent: PaletteAccent;
  /** Ausräumen dürfen Eltern. */
  canManage: boolean;
  onClear: () => void;
  onToggled: (item: ShoppingItem) => void;
  onToggleError: (cause: unknown) => void;
}

/** Was schon im Wagen liegt, unter der Liste. Am Handy zugeklappt. */
export function ShoppingCartPanel({ items, accent, canManage, onClear, onToggled, onToggleError }: ShoppingCartPanelProps) {
  const isMobile = useMediaQuery(useTheme().breakpoints.down('sm'));
  const [isOpen, setIsOpen] = useState(false);
  if (!items.length) return null;
  const showsItems = !isMobile || isOpen;
  const title = <><ShoppingBagOutlined /> Im Wagen <small>{items.length}</small></>;
  return (
    <section className="fh-shopping-cart" aria-label={`Im Wagen, ${items.length}`}>
      <header>
        <h2>{isMobile ? <Button aria-expanded={isOpen} aria-controls="shopping-cart-items" endIcon={<ExpandMoreRounded className={isOpen ? 'is-open' : undefined} />} onClick={() => setIsOpen(value => !value)}>{title}</Button> : title}</h2>
        {canManage && showsItems && <Button startIcon={<CleaningServicesRounded />} onClick={onClear}>Erledigte entfernen</Button>}
      </header>
      {showsItems && <ul id="shopping-cart-items">{items.map(item => <li key={item.id}><ShoppingItemRow item={item} accent={accent} onToggled={onToggled} onToggleError={onToggleError} /></li>)}</ul>}
    </section>
  );
}
