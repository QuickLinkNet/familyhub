import { useEffect, useState } from 'react';
import { ReplayRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { DoorTitle } from '../atoms/DoorTitle';
import { DoorCard } from '../templates/DoorPage';
import { FamilyHouse } from './FamilyHouse';

interface GateProps {
  guest?: boolean;
}

/** „Einen Moment …“, erst nach kurzer Zeit, damit beim Öffnen nichts blitzt. */
export function GateWaiting({ guest, children = 'FamilyHub wird geöffnet.' }: GateProps & { children?: string }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(true), 300);
    return () => window.clearTimeout(timer);
  }, []);
  if (!visible) return null;
  return (
    <DoorCard guest={guest}>
      <span className="fh-door-spinner" role="status" aria-label="Wird geladen" />
      <DoorTitle accent="Moment …">Einen</DoorTitle>
      <p className="fh-door-lead">{children}</p>
    </DoorCard>
  );
}

/** Server oder Netz sind weg. */
export function GateOffline({ guest, onRetry }: GateProps & { onRetry: () => void }) {
  return (
    <DoorCard guest={guest}>
      <FamilyHouse members={[]} className="is-small" />
      <DoorTitle accent="keiner auf.">Gerade macht</DoorTitle>
      <p className="fh-door-lead" role="alert">FamilyHub ist nicht erreichbar. Prüfe deine Internetverbindung oder versuche es gleich noch einmal.</p>
      <Button className="fh-door-cta" variant="contained" startIcon={<ReplayRounded />} onClick={onRetry}>Erneut versuchen</Button>
    </DoorCard>
  );
}
