import { FavoriteRounded } from '@mui/icons-material';
import { couplesOf, mostHearts } from './loveNumbers';

/** Alle Paare einer Zielzahl. `now` lässt das Paar leuchten, zu dem diese Zahl gehört. */
export function LoveCouples({ target, now }: { target: number; now?: number }) {
  return <ul className="love-couples" aria-label={`Verliebte Paare der ${target}`}>
    {couplesOf(target).map(couple => {
      const [a, b] = couple;
      return <li key={a} data-now={now !== undefined && couple.includes(now)} aria-label={`${a} und ${b}`}>{a}<FavoriteRounded aria-hidden="true" />{b}</li>;
    })}
  </ul>;
}

export function LoveHearts({ count }: { count: number }) {
  return <span className="love-hearts" role="img" aria-label={`${count} von ${mostHearts} Herzen`}>
    {Array.from({ length: mostHearts }, (_, place) => <FavoriteRounded key={place} data-won={place < count} />)}
  </span>;
}
