import { UndoRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { Link } from 'react-router-dom';
import { MeterBar } from '../../../components/atoms/MeterBar';
import { Stars } from '../../../components/atoms/Stars';
import { UndoToast } from '../../../components/molecules/UndoToast';
import { resolveMemberColor } from '../../../theme/memberPalette';
import { paletteAccent } from '../../../theme/paletteAccent';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { JarPicture } from '../../rewards/components/StarJars';
import { useWishRequests } from '../../rewards/hooks/useWishRequests';
import { useKidStars } from '../hooks/useKidStars';

interface KidStarJarProps {
  /** Abgehakt, aber noch nicht gespeichert. */
  unsaved: number;
  /** Sterne der gerade abgehakten Aufgabe: „+3 gerade eben“. */
  justEarned: number;
}

/** Dasselbe Glas wie in den Schätzen. Reichen die Sterne, fragt das Kind den Wunsch bei den Eltern an (Spec 22 §12 E2). */
export function KidStarJar({ unsaved, justEarned }: KidStarJarProps) {
  const { points, wish, enough, hasRewards, share, pending, requestable, declined } = useKidStars(unsaved);
  const wishes = useWishRequests();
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
      {pending && <p className="fh-kid-wish-ready">{pending.reward.icon} „{pending.reward.title}“ ist angefragt. Deine Eltern schauen bald drauf.</p>}
      {!pending && requestable && <p className="fh-kid-wish-ready">Deine Sterne reichen für {requestable.icon} „{requestable.title}“!</p>}
      {!pending && !requestable && enough && <p className="fh-kid-wish-ready">Du hast genug Sterne für einen Wunsch!</p>}
      {!pending && declined && <p className="fh-kid-wish-ready">„{declined.reward.title}“ war diesmal ein Nein{declined.reason ? `: ${declined.reason}` : '.'}</p>}
      {!hasRewards && <p className="fh-kid-wish-ready">Noch kein Wunsch im Regal. Erzähl deinen Eltern, worauf du dich freust!</p>}
      {pending && (
        <>
          <Button className="fh-kid-jar-button" variant="outlined" disabled>Angefragt&nbsp;<span aria-hidden="true">⏳</span></Button>
          <Button className="fh-kid-jar-withdraw" size="small" startIcon={<UndoRounded />} disabled={wishes.busy} onClick={() => void wishes.withdraw(pending)}>Anfrage zurückziehen</Button>
        </>
      )}
      {!pending && requestable && (
        <Button className="fh-kid-jar-button" variant="contained" disabled={wishes.busy} onClick={() => void wishes.request(requestable)}>
          <span aria-hidden="true">🎁</span>&nbsp;Wunsch anfragen
        </Button>
      )}
      {!pending && !requestable && hasRewards && <Button className="fh-kid-jar-button" component={Link} to="/rewards" variant="outlined">Zum Wunschregal</Button>}
      <UndoToast message={wishes.feedback.message} error={wishes.feedback.isError} />
    </section>
  );
}
