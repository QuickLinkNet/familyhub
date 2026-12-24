import { Button, Portal } from '@mui/material';
import { useEffect } from 'react';
import { ConfettiBurst } from '../../../components/atoms/ConfettiBurst';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import type { Reward } from '../../rewards/types/reward';
import type { BoardKid } from '../types/board';

interface GoalReachedDialogProps {
  kid: BoardKid;
  wish: Reward;
  own: boolean;
  /** Eltern lösen gleich ein, Kinder fragen an. */
  isAdult: boolean;
  pending: boolean;
  onAccept: () => void;
  onClose: () => void;
}

/** Der große Moment: Mit diesem Magneten reichen die Sterne für den Wunsch. */
export function GoalReachedDialog({ kid, wish, own, isAdult, pending, onAccept, onClose }: GoalReachedDialogProps) {
  // Die Karte rutscht nach dem Magneten weiter. Der Fokus geht deshalb zur Seite, ohne zu scrollen.
  useEffect(() => () => document.getElementById('main-content')?.focus({ preventScroll: true }), []);
  return (
    <>
      <ResponsiveDialog
        open
        restoreFocus={false}
        width={560}
        symbol={{ icon: wish.icon }}
        eyebrow={`${wish.costPoints} von ${wish.costPoints} Sternen`}
        title={own ? <>Du hast dein <em>Ziel</em> erreicht!</> : <>{kid.name} hat das <em>Ziel</em> erreicht!</>}
        onClose={onClose}
        actions={<>
          <Button disabled={pending} onClick={onClose}>Später</Button>
          <Button autoFocus variant="contained" disabled={pending} startIcon={<span aria-hidden="true">{wish.icon}</span>} onClick={onAccept}>{isAdult ? 'Jetzt einlösen' : 'Wunsch anfragen'}</Button>
        </>}
      >
        <p className="fh-goal-reward">{isAdult ? <>Als Belohnung wartet: <strong>{wish.title}</strong></> : <>Frag deine Eltern nach: <strong>{wish.title}</strong></>}</p>
      </ResponsiveDialog>
      <Portal><div className="fh-goal-confetti"><ConfettiBurst variant="rain" /><ConfettiBurst variant="rain" /></div></Portal>
    </>
  );
}
