/** Helfer für einen einzelnen Schlag. Kaufen kann man sie im Laden (Preise: api/services/GolfCatalog.php). */
export type ItemId = 'saft' | 'windstille' | 'zielwasser' | 'klee';
export interface Item { name: string; hint: string; icon: string; /** Hilft auch beim Putten. */ putt: boolean }
export const ITEMS: Record<ItemId, Item> = {
  saft: { name: 'Turbo-Saft', hint: 'Füllt sofort ein Turbo-Feld', icon: '🧃', putt: false },
  windstille: { name: 'Windstille', hint: 'Bei diesem Schlag weht kein Wind', icon: '🎐', putt: false },
  zielwasser: { name: 'Zielwasser', hint: 'Die goldene Mitte wird doppelt so breit', icon: '💧', putt: true },
  klee: { name: 'Glücksklee', hint: 'Sand und hohes Gras stören nicht', icon: '🍀', putt: false },
};
export const ITEM_IDS = Object.keys(ITEMS) as ItemId[];
