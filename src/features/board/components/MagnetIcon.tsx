import type { ReactNode } from 'react';
import type { MagnetShape } from '../types/board';

const petals = [[12, 6.5], [17.3, 10.3], [15.3, 16.5], [8.7, 16.5], [6.7, 10.3]];

const drawings: Record<MagnetShape, ReactNode> = {
  stern: <path d="M12 2.600l2.9 5.9 6.5.9-4.7 4.6 1.1 6.500L12 17.400l-5.8 3.1 1.1-6.500L2.6 9.400l6.5-.9z" />,
  planet: <><circle cx="12" cy="12" r="6.3" /><path className="is-line" d="M2.6 16.200C4.4 18.7 20 11 21.5 7.9" /></>,
  blume: <>{petals.map(([cx, cy]) => <circle key={cx} cx={cx} cy={cy} r="3.7" />)}<circle className="is-light" cx="12" cy="12" r="2.7" /></>,
  rakete: <><path d="M12 2c4 3 5 7 4.5 12h-9C7 9 8 5 12 2z" /><path d="M7 11l-3.5 5 4 .5zM17 11l3.5 5-4 .5zM9.8 16h4.400L12 22z" /><circle className="is-light" cx="12" cy="9" r="1.9" /></>,
  herz: <path d="M12 20.500C3 14.5 2.5 9 5 6.300c2.2-2.3 5.4-1.5 7 1.2 1.6-2.7 4.8-3.5 7-1.2 2.5 2.7 2 8.2-7 14.200z" />,
};

/** Die Form auf dem Magneten, Farbe kommt vom Text. */
export function MagnetIcon({ shape }: { shape: MagnetShape }) {
  return <svg className="fh-magnet-icon" viewBox="0 0 24 24" aria-hidden="true">{drawings[shape]}</svg>;
}
