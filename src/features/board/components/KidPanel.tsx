import { PanelCard } from '../../../components/molecules/PanelCard';
import { starsLabel } from '../../rewards/utils/wishes';
import type { KidGoal } from '../hooks/useBoardGoals';
import type { BoardKid, MagnetShape } from '../types/board';
import { MagnetPicker } from './MagnetPicker';

interface KidPanelProps { kid: BoardKid; kids: BoardKid[]; goal: KidGoal; onShape: (shape: MagnetShape) => void }

/** Rechte Spalte für Kinder: eigener Magnet, der nächste Wunsch und ein Satz, wie es geht. */
export function KidPanel({ kid, kids, goal, onShape }: KidPanelProps) {
  const { wish, points, reached } = goal;
  return (
    <PanelCard title="Dein Magnet" icon={<span aria-hidden="true">🧲</span>}>
      <MagnetPicker kid={kid} kids={kids} onChange={onShape} />
      {wish && (
        <div className="fh-wish-tile">
          <span aria-hidden="true">{wish.icon}</span>
          <strong>{wish.title}</strong>
          <small>{reached ? 'Deine Sterne reichen!' : `noch ${starsLabel(wish.costPoints - points)}`}</small>
        </div>
      )}
      <p className="fh-form-hint">Tippe auf einen gestrichelten Kreis, wenn du etwas geschafft hast.</p>
    </PanelCard>
  );
}
