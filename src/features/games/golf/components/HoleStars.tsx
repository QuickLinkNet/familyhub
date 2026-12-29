import type { CSSProperties } from 'react';

/** Drei Sterne unter Par, zwei für Par, einer fürs Ankommen. */
export function HoleStars({ count, small = false }: { count: number; small?: boolean }) {
  return (
    <span className={`golf-stars${small ? ' is-small' : ''}`} role="img" aria-label={`${count} von 3 Sternen`}>
      {[0, 1, 2].map(index => (
        <svg key={index} viewBox="0 0 48 48" className={index < count ? 'is-on' : undefined} style={{ '--i': index } as CSSProperties} aria-hidden="true">
          <path d="M24 4 l6 12.6 13.8 1.9 -10 9.6 2.5 13.7 -12.3 -6.7 -12.3 6.7 2.5 -13.7 -10 -9.6 13.8 -1.9Z" />
        </svg>
      ))}
    </span>
  );
}
