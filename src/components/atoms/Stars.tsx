import { StarRounded } from '@mui/icons-material';

/** Sterne als Zahl mit Stern. `signed` zeigt Plus und Minus. */
export function Stars({ value, signed = false }: { value: number; signed?: boolean }) {
  const sign = !signed ? '' : value < 0 ? '−' : '+';
  return <span className={`fh-stars${signed && value < 0 ? ' is-minus' : ''}`}>{sign}{(signed ? Math.abs(value) : value).toLocaleString('de-DE')}<StarRounded aria-label={Math.abs(value) === 1 ? 'Stern' : 'Sterne'} /></span>;
}
