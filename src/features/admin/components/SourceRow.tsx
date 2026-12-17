import { Switch } from '@mui/material';
import type { ReactNode } from 'react';
import { paletteAccent } from '../../../theme/paletteAccent';

interface SourceRowProps {
  color: string;
  name: string;
  note: string;
  warn?: boolean;
  active: boolean;
  pending: boolean;
  actions?: ReactNode;
  onToggle: (active: boolean) => void;
}

/** Ein Kalender mit Farbe, letztem Abgleich und Schalter. */
export function SourceRow({ color, name, note, warn = false, active, pending, actions, onToggle }: SourceRowProps) {
  return (
    <li className={`fh-source-row${active ? '' : ' is-off'}`}>
      <i style={paletteAccent(color).css} aria-hidden="true" />
      <div><b>{name}</b><small className={warn ? 'is-warn' : undefined}>{note}</small></div>
      {actions}
      <Switch checked={active} disabled={pending} onChange={event => onToggle(event.target.checked)} slotProps={{ input: { role: 'switch', 'aria-label': `${name} anzeigen` } }} />
    </li>
  );
}
