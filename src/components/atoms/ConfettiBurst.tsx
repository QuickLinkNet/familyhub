import type { CSSProperties } from 'react';

/**
 * Kleiner Konfetti-Kranz (8 Punkte) oder Regen über einer Karte (24 Streifen).
 * Reine Zierde; bei reduzierter Bewegung blendet das Stylesheet ihn aus.
 */
export function ConfettiBurst({ variant = 'ring' }: { variant?: 'ring' | 'rain' }) {
  const count = variant === 'ring' ? 8 : 24;
  return (
    <span className={`fh-confetti is-${variant}`} aria-hidden="true">
      {Array.from({ length: count }, (_, index) => <i key={index} style={{ '--i': index } as CSSProperties} />)}
    </span>
  );
}
