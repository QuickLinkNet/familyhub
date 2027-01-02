import { CloseRounded, SearchRounded } from '@mui/icons-material';
import { IconButton, InputAdornment, TextField } from '@mui/material';
import type { ReactNode } from 'react';
import { cardAccent, type CardAccentId } from '../../theme/cardAccents';
import { ChoiceChips } from '../molecules/ChoiceChips';

export interface MagnetGroup<T extends string> { key: T; label: string; icon: string; accent?: CardAccentId }

interface MagnetTrayProps<T extends string> {
  /** „Kartenkasten“, auch zum Vorlesen. */
  name: string;
  icon: string;
  /** Einzahl und Mehrzahl: Karte, Karten. */
  noun: [string, string];
  total: number;
  found: number;
  hint: ReactNode;
  query: string;
  onQuery: (query: string) => void;
  groups: MagnetGroup<T>[];
  group: T;
  onGroup: (group: T) => void;
  heading: string;
  empty: string;
  /** Kleiner Knopf im Kopf. */
  action?: ReactNode;
  footer: ReactNode;
  /** Nur wo der Kasten als Schublade kommt. */
  onClose?: () => void;
  /** `tiles` legt die Magnete nebeneinander. */
  deck?: 'strips' | 'tiles';
  children: ReactNode;
}

/** Kasten zum Aussuchen: Suche, Farbgruppen und die Karten oder Magnete der Gruppe als Listeneinträge. */
export function MagnetTray<T extends string>({ name, icon, noun, total, found, hint, query, onQuery, groups, group, onGroup, heading, empty, action, footer, onClose, deck = 'strips', children }: MagnetTrayProps<T>) {
  return (
    <section className="fh-glass fh-tray" aria-label={name}>
      <header>
        <h2 className="fh-panel-title"><span aria-hidden="true">{icon}</span> {name} <small>{total}</small></h2>
        {action}
        {onClose && <IconButton aria-label={`${name} schließen`} onClick={onClose}><CloseRounded /></IconButton>}
      </header>
      <p>{hint}</p>
      <TextField
        size="small"
        placeholder={`${noun[0]} suchen`}
        value={query}
        onChange={event => onQuery(event.target.value)}
        slotProps={{ htmlInput: { 'aria-label': `${noun[0]} suchen` }, input: { startAdornment: <InputAdornment position="start"><SearchRounded /></InputAdornment> } }}
      />
      <ChoiceChips<T>
        className="fh-tray-groups"
        label="Farbgruppe"
        variant="swatch"
        value={group}
        onChange={onGroup}
        options={groups.map(({ key, label, icon: picture, accent }) => ({ value: key, name: label, label: null, icon: <span style={accent && cardAccent(accent)}>{picture}</span> }))}
      />
      <h3>{heading} <small>{found} {found === 1 ? noun[0] : noun[1]}</small></h3>
      <ul className={`fh-tray-deck is-${deck}`}>
        {children}
        {found === 0 && <li className="fh-tray-empty">{empty}</li>}
      </ul>
      {footer}
    </section>
  );
}
