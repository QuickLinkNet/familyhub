import { useEffect, useRef, type ReactNode } from 'react';
import { ConfettiBurst } from '../../../../components/atoms/ConfettiBurst';

/** Ergebnis über der Bahn: Überschrift, ein Satz, Sterne oder Rangliste und die Knöpfe. */
export function GolfResult({ title, detail, children, actions }: { title: string; detail: string; children: ReactNode; actions: ReactNode }) {
  const card = useRef<HTMLDivElement>(null);
  useEffect(() => card.current?.focus({ preventScroll: true }), []);
  return (
    <div className="golf-result">
      <ConfettiBurst variant="rain" />
      <div ref={card} role="dialog" aria-labelledby="golf-result-title" tabIndex={-1}>
        <h2 id="golf-result-title">{title}</h2>
        <p>{detail}</p>
        {children}
        <div className="golf-result-actions">{actions}</div>
      </div>
    </div>
  );
}
