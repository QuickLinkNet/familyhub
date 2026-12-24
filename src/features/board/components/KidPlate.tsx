import { ButtonBase } from '@mui/material';
import { MeterBar } from '../../../components/atoms/MeterBar';
import { paletteAccent } from '../../../theme/paletteAccent';
import type { KidGoal } from '../hooks/useBoardGoals';
import type { BoardKid } from '../types/board';
import { Magnet } from './Magnet';

interface KidPlateProps {
  kid: BoardKid;
  goal: KidGoal;
  /** Öffnet die Wahl der Magnetform. Ohne Angabe ist der Magnet nur Zierde. */
  onMagnet?: () => void;
  /** Öffnet den Ziel-Dialog, wenn die Sterne reichen. */
  onGoal?: () => void;
}

/** Namensschild wie an der echten Tafel: Magnet, Name, Belohnung und Sterne bis zum Ziel. */
export function KidPlate({ kid, goal, onMagnet, onGoal }: KidPlateProps) {
  const { points, wish, reached } = goal;
  const magnet = <Magnet kid={kid} size="large" />;
  return (
    <section className={`fh-plate${reached ? ' is-reached' : ''}`} style={paletteAccent(kid.color).css} aria-label={kid.name}>
      {onMagnet ? <ButtonBase className="fh-plate-magnet" aria-label={`Magnet von ${kid.name} ändern`} onClick={onMagnet}>{magnet}</ButtonBase> : magnet}
      <div className="fh-plate-body">
        <h2>{kid.name}</h2>
        <p>{wish ? <><span aria-hidden="true">{wish.icon}</span> {wish.title}</> : 'Noch kein Wunsch im Regal'}</p>
        <MeterBar value={Math.max(0, points)} max={wish?.costPoints ?? 1} label={wish ? `Sterne von ${kid.name} für ${wish.title}` : `Sterne von ${kid.name}`} />
      </div>
      <div className="fh-plate-count">
        {/* Der Schlüssel lässt die Zahl bei jedem neuen Stern kurz hüpfen. */}
        <strong key={points}>{points}</strong>
        {reached && onGoal
          ? <ButtonBase aria-label={`Ziel von ${kid.name} ansehen`} onClick={onGoal}>geschafft!</ButtonBase>
          : <small>{!wish ? 'Sterne' : reached ? 'geschafft!' : `von ${wish.costPoints}`}</small>}
      </div>
    </section>
  );
}
