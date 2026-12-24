import { AddRounded, AutoAwesomeRounded, FamilyRestroomRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { Link } from 'react-router-dom';
import { StatePanel } from '../../../components/molecules/StatePanel';
import { starterCards } from '../constants/starterCards';
import type { BoardView } from '../hooks/useBoardView';
import type { CardDraft } from '../types/board';

interface BoardEmptyProps {
  view: BoardView;
  onPick?: (cards: CardDraft[]) => void;
  /** Öffnet den Kasten, wo er nicht schon neben der Tafel steht. */
  onOpenTray?: () => void;
}

/** Leere Tafel: mit einem Tipp hängen die beliebtesten Karten. */
export function BoardEmpty({ view, onPick, onOpenTray }: BoardEmptyProps) {
  if (view.kids.length === 0) {
    return <StatePanel emoji="🧒" title="Wer bekommt Magnete?" description="Lege zuerst eure Kinder an, dann bekommt jedes seinen eigenen Magneten." action={view.isAdult && <Button component={Link} to="/family" variant="contained" startIcon={<FamilyRestroomRounded />}>Zur Familie</Button>} />;
  }
  if (!view.context.isCurrentWeek) return <StatePanel emoji="🗓️" title="In dieser Woche hing nichts" description="Mit den Pfeilen oben kommt ihr zurück." />;
  if (!view.isEmpty) return <StatePanel emoji="🧲" title={view.own ? 'Du hast noch keine Karte' : 'Noch keine Karte für dieses Kind'} description="Eltern heften Karten aus dem Kartenkasten an." />;
  if (!onPick) return <StatePanel emoji="🧲" title="Eure Tafel ist noch leer" description="Eltern heften am Handy oder Computer die ersten Karten an." />;
  return (
    <StatePanel
      emoji="🧲"
      title="Eure Tafel ist noch leer"
      description={`Startet mit ${starterCards.length} beliebten Karten oder sucht euch eigene aus.`}
      action={(
        <div className="fh-board-start">
          <Button variant="contained" startIcon={<AutoAwesomeRounded />} onClick={() => onPick(starterCards)}>Starter-Set anheften</Button>
          {onOpenTray && <Button variant="outlined" startIcon={<AddRounded />} onClick={onOpenTray}>Kartenkasten öffnen</Button>}
        </div>
      )}
    />
  );
}
