import { urgencies, urgencyLabels } from '../constants/labels';
import { useCinemaRoom } from '../hooks/useCinemaRoom';

export const Flame = ({ lit = true }: { lit?: boolean }) => (
  <svg className={`fh-flame${lit ? ' is-lit' : ''}`} viewBox="0 0 16 20" aria-hidden="true">
    <path d="M8.3.6c.6 3-1 4.500-2.700 6.500C3.900 9 2 10.900 2 13.600c0 3.600 2.700 6 6 6s6-2.300 6-5.900c0-2.500-1.200-4.300-2.300-5.800-.2 1.200-.8 2.100-1.700 2.600C10.600 6.700 10.300 2.800 8.300.6z" fill="currentColor" />
  </svg>
);

/** Fünf Flammen in der Farbe der Person. */
export function FlameScale({ memberId, value }: { memberId: string; value: number }) {
  const { memberOf, sideOf } = useCinemaRoom();
  return (
    <span className="fh-flames" data-side={sideOf(memberId)} role="img" aria-label={`${memberOf(memberId)?.name}: ${value} von 5, ${urgencyLabels[value]}`}>
      {urgencies.map(step => <Flame key={step} lit={step <= value} />)}
    </span>
  );
}
