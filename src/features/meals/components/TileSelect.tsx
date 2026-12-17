import { Select } from '@mui/material';
import type { ReactNode } from 'react';

interface TileSelectProps {
  label: string;
  value: string;
  className?: string;
  onChange: (value: string) => void;
  /** Breiteres Menü für längere Wörter. */
  wide?: boolean;
  /** Was im geschlossenen Feld steht. */
  display?: ReactNode;
  /** `MenuItem`-Liste, erscheint als Kacheln in drei Spalten. */
  children: ReactNode;
}

/** Kompakte Auswahl ohne eigene Beschriftung, für Zeilen in einem Formular. */
export function TileSelect({ label, value, className, onChange, wide = false, display, children }: TileSelectProps) {
  return (
    <Select
      className={className}
      value={value}
      onChange={event => onChange(event.target.value)}
      renderValue={display === undefined ? undefined : () => display}
      SelectDisplayProps={{ 'aria-label': `${label}: ${value}` }}
      MenuProps={{ PaperProps: { className: `fh-tile-menu${wide ? ' is-wide' : ''}` } }}
    >
      {children}
    </Select>
  );
}
