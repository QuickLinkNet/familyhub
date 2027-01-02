import { AddRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useState } from 'react';
import { MagnetTray } from '../../../components/organisms/MagnetTray';
import type { DragHandlers } from '../../../hooks/useCardDrag';
import { magnetCatalogue } from '../constants/magnetCatalogue';
import { magnetGroups, plannerGroup } from '../constants/magnetGroups';
import type { MagnetGroupKey, PlannerCell, TrayMagnet } from '../types/planner';
import { cellName } from '../utils/plannerText';
import { MagnetTile } from './MagnetTile';

type TrayGroup = MagnetGroupKey | 'own';

interface PlannerTrayProps {
  own: TrayMagnet[];
  /** Feld, für das ausgesucht wird. */
  target: PlannerCell | null;
  onPick: (magnet: TrayMagnet) => void;
  onOwn: () => void;
  onRemoveOwn: (magnet: TrayMagnet) => void;
  /** Nur wo der Planer daneben zu sehen ist. */
  dragHandlers?: DragHandlers<TrayMagnet>;
  onClose?: () => void;
}

/** Der Magnetkasten: alle Magnete in acht Gruppen und die eigenen. */
export function PlannerTray({ own, target, onPick, onOwn, onRemoveOwn, dragHandlers, onClose }: PlannerTrayProps) {
  const [group, setGroup] = useState<TrayGroup>('freizeit');
  const [query, setQuery] = useState('');
  const [tidying, setTidying] = useState(false);
  const words = query.trim().toLocaleLowerCase('de-DE');
  const shownGroup = group === 'own' && own.length === 0 ? 'freizeit' : group;
  const shown = words
    ? [...own, ...magnetCatalogue].filter(magnet => magnet.title.toLocaleLowerCase('de-DE').includes(words))
    : shownGroup === 'own' ? own : magnetCatalogue.filter(magnet => magnet.group === shownGroup);
  const removing = tidying && shownGroup === 'own' && !words;
  return (
    <MagnetTray<TrayGroup>
      name="Magnete"
      icon="🧲"
      noun={['Magnet', 'Magnete']}
      total={magnetCatalogue.length + own.length}
      found={shown.length}
      hint={target ? <>Was kommt am <strong>{cellName(target)}</strong>?</> : dragHandlers ? 'Auf einen Tag ziehen oder antippen.' : 'Magnet antippen, dann den Tag wählen.'}
      query={query}
      onQuery={setQuery}
      groups={[...magnetGroups, ...(own.length ? [{ key: 'own' as const, label: 'Eigene Magnete', icon: '✍️' }] : [])]}
      group={shownGroup}
      onGroup={next => { setGroup(next); setQuery(''); setTidying(false); }}
      heading={words ? 'Gefunden' : shownGroup === 'own' ? 'Eigene Magnete' : plannerGroup(shownGroup).label}
      empty="Nichts gefunden. Mach einfach einen eigenen."
      deck="tiles"
      action={shownGroup === 'own' && !words && <Button size="small" aria-pressed={tidying} onClick={() => setTidying(!tidying)}>{tidying ? 'Fertig' : 'Aussortieren'}</Button>}
      footer={<Button variant="outlined" startIcon={<AddRounded />} onClick={onOwn}>Eigenen Magneten machen</Button>}
      onClose={onClose}
    >
      {shown.map(magnet => (
        <li key={magnet.id ?? magnet.title}>
          <MagnetTile
            {...(removing ? undefined : dragHandlers?.(magnet))}
            face={magnet}
            className={removing ? 'is-removing' : ''}
            aria-label={removing ? `${magnet.title} aus dem Kasten nehmen` : magnet.title}
            onClick={() => (removing ? onRemoveOwn(magnet) : onPick(magnet))}
          />
        </li>
      ))}
    </MagnetTray>
  );
}
