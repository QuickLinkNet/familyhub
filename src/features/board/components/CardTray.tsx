import { AddRounded, CheckRounded, PushPinRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useState } from 'react';
import { MagnetTray } from '../../../components/organisms/MagnetTray';
import type { DragHandlers } from '../../../hooks/useCardDrag';
import { cardGroups, groupOf } from '../constants/cardGroups';
import type { BoardCard, BoardWeek, CardDraft } from '../types/board';
import { filterTray, trayCards, type TrayCard, type TrayGroup } from '../utils/trayCards';
import { CardStrip } from './CardStrip';

interface CardTrayProps {
  week: BoardWeek;
  onPick: (cards: CardDraft[]) => void;
  /** Hängt die Karte schon, wird sie geändert statt doppelt angeheftet. */
  onEdit: (card: BoardCard) => void;
  onOwnCard: () => void;
  /** Nur wo die Tafel daneben zu sehen ist. */
  dragHandlers?: DragHandlers<CardDraft>;
  onClose?: () => void;
}

/** Der Kartenkasten: Gruppe wählen oder suchen, dann ziehen oder antippen. „Mehrere“ sammelt Karten für einmal „Für wen?“. */
export function CardTray({ week, onPick, onEdit, onOwnCard, dragHandlers, onClose }: CardTrayProps) {
  const [group, setGroup] = useState<TrayGroup>('morgen');
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<TrayCard[] | null>(null);
  const all = trayCards(week);
  const shown = filterTray(all, group, query);
  const has = (card: TrayCard) => Boolean(picked?.some(entry => entry.id === card.id));
  const tap = (card: TrayCard) => {
    if (card.pinned) onEdit(card.pinned);
    else if (picked) setPicked(has(card) ? picked.filter(entry => entry.id !== card.id) : [...picked, card]);
    else onPick([card.draft]);
  };
  const heading = query.trim() ? 'Gefunden' : group === 'own' ? 'Eigene Karten' : groupOf(group).label;

  return (
    <MagnetTray<TrayGroup>
      name="Kartenkasten"
      icon="🗃️"
      noun={['Karte', 'Karten']}
      total={all.length}
      found={shown.length}
      hint={picked ? 'Tippe alle Karten an, die ihr braucht.' : dragHandlers ? 'Karte an die Tafel ziehen oder antippen.' : 'Karte antippen, dann „Für wen?“ wählen.'}
      query={query}
      onQuery={setQuery}
      groups={[...cardGroups, ...(week.ownCards.length ? [{ key: 'own' as const, label: 'Eigene Karten', icon: '✍️' }] : [])]}
      group={group}
      onGroup={next => { setGroup(next); setQuery(''); }}
      heading={heading}
      empty="Keine Karte gefunden. Beschrifte einfach eine eigene."
      action={<Button size="small" aria-pressed={picked !== null} onClick={() => setPicked(picked ? null : [])}>{picked ? 'Abbrechen' : 'Mehrere'}</Button>}
      footer={picked?.length
        ? <Button variant="contained" startIcon={<PushPinRounded />} onClick={() => { onPick(picked.map(card => card.draft)); setPicked(null); }}>{picked.length} {picked.length === 1 ? 'Karte' : 'Karten'} anheften</Button>
        : <Button variant="outlined" startIcon={<AddRounded />} onClick={onOwnCard}>Eigene Karte beschriften</Button>}
      onClose={onClose}
    >
      {shown.map(card => (
        <li key={card.id}>
          <CardStrip
            {...(!card.pinned && !picked ? dragHandlers?.(card.draft) : undefined)}
            card={card.draft}
            className={`${card.pinned ? 'is-pinned' : ''}${has(card) ? ' is-picked' : ''}`}
            aria-pressed={picked && !card.pinned ? has(card) : undefined}
            aria-label={card.pinned ? `${card.draft.title}, hängt schon, ändern` : card.draft.title}
            end={card.pinned ? <PushPinRounded className="fh-strip-end" /> : has(card) ? <CheckRounded className="fh-strip-end" /> : undefined}
            onClick={() => tap(card)}
          />
        </li>
      ))}
    </MagnetTray>
  );
}
