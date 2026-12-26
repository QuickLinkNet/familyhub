import type { CSSProperties, ReactNode } from 'react';
import type { SwipeDeckState } from '../../hooks/useSwipeDeck';

interface SwipeStackProps<T extends { id: string }> {
  deck: SwipeDeckState<T>;
  /** Das Wort, das beim Wischen auf der Karte erscheint. */
  words: { yes: string; no: string };
  children: (card: T) => ReactNode;
}

/** Die obersten drei Karten eines Stapels. Nur die oberste lässt sich ziehen. */
export function SwipeStack<T extends { id: string }>({ deck: { stack, swipe }, words, children }: SwipeStackProps<T>) {
  const { offset, leaving, handlers } = swipe;
  const wants = leaving ?? (Math.abs(offset) > 24 ? offset > 0 : null);
  return (
    <div className="fh-swipe-stack">
      {stack.slice(0, 3).map((card, depth) => (depth === 0 ? (
        <div key={card.id} className={`fh-swipe-card is-top${leaving === null ? '' : leaving ? ' is-yes' : ' is-no'}`} style={{ '--swipe': `${offset}px`, '--tilt': `${offset / 18}deg` } as CSSProperties} {...handlers}>
          {children(card)}
          {wants !== null && <span className={`fh-swipe-word ${wants ? 'is-yes' : 'is-no'}`} aria-hidden="true">{wants ? words.yes : words.no}</span>}
        </div>
      ) : <div key={card.id} className="fh-swipe-card" style={{ '--depth': depth } as CSSProperties}>{children(card)}</div>)).reverse()}
    </div>
  );
}
