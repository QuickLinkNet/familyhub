import { Button } from '@mui/material';
import { Link } from 'react-router-dom';
import { MeterBar } from '../../../components/atoms/MeterBar';
import { Stars } from '../../../components/atoms/Stars';
import { resolveMemberColor } from '../../../theme/memberPalette';
import { paletteAccent } from '../../../theme/paletteAccent';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { JarPicture } from '../../rewards/components/StarJars';
import { useKidStars } from '../hooks/useKidStars';

interface KidStarJarProps {
  /** Abgehakt, aber noch nicht gespeichert. */
  unsaved: number;
  /** Sterne der gerade abgehakten Aufgabe: „+3 gerade eben“. */
  justEarned: number;
}

/**
 * Dasselbe Glas wie in den Schätzen. Einlösen ist hier nur ein Weg zum Wunschregal:
 * eine Anfrage an die Eltern gibt es auf dem Server noch nicht (Spec 22, E2).
 */
export function KidStarJar({ unsaved, justEarned }: KidStarJarProps) {
  const { points, wish, enough, hasRewards, share } = useKidStars(unsaved);
  const { user } = useCurrentUser();
  const accent = user ? paletteAccent(resolveMemberColor(user)).css : undefined;
  const left = wish ? wish.costPoints - points : 0;
  return (
    <section className="fh-glass fh-kid-jar" aria-label="Mein Sternenglas" style={accent}>
      <p className="fh-kid-eyebrow">Mein Sternenglas</p>
      <div className="fh-kid-jar-body">
        <JarPicture share={share} />
        <div>
          <strong className="fh-kid-jar-count"><Stars value={points} /></strong>
          <span>{justEarned > 0 ? <em className="fh-kid-plus">+{justEarned} gerade eben</em> : 'Sterne gesammelt'}</span>
        </div>
      </div>
      {wish && (
        <div className="fh-kid-wish">
          <span className="fh-kid-wish-icon" aria-hidden="true">{wish.icon}</span>
          <div>
            <small>Mein nächster Wunsch</small>
            <strong>{wish.title}</strong>
            <MeterBar value={points} max={wish.costPoints} label={`Sterne für ${wish.title}`} />
            <small>noch <b>{left}</b> {left === 1 ? 'Stern' : 'Sterne'}</small>
          </div>
        </div>
      )}
      {enough && <p className="fh-kid-wish-ready">Du hast genug Sterne für einen Wunsch!</p>}
      {!hasRewards && <p className="fh-kid-wish-ready">Noch kein Wunsch im Regal. Erzähl deinen Eltern, worauf du dich freust!</p>}
      {hasRewards && (
        <Button className="fh-kid-jar-button" component={Link} to="/rewards" variant={enough ? 'contained' : 'outlined'}>
          {enough ? <><span aria-hidden="true">🎁</span>&nbsp;Wunsch einlösen</> : 'Zum Wunschregal'}
        </Button>
      )}
    </section>
  );
}
