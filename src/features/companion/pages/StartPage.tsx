import { useEffect, useRef, useState } from 'react';
import { InfoOutlined, LoginRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { DoorTitle } from '../../../components/atoms/DoorTitle';
import { GateOffline, GateWaiting } from '../../../components/organisms/GateMessage';
import { DoorCard } from '../../../components/templates/DoorPage';
import { ApiError } from '../../../services/apiClient';
import { firstName } from '../../../utils/callName';
import { useAuthSession, useOpenWithStartKey } from '../../auth/hooks/useAuth';
import { KeyPicture } from '../components/KeyPicture';

/** Die eigene Adresse eines Kindes: Sie öffnet sofort sein Profil. Symbole aus Version 0.55 bis 0.61 tragen den Schlüssel hinter der Raute. */
export function StartPage() {
  const { hash } = useLocation();
  const key = useParams().key ?? hash.slice(1);
  const navigate = useNavigate();
  const session = useAuthSession();
  const user = session.data?.user;
  const open = useOpenWithStartKey();
  const [agreed, setAgreed] = useState(false);
  const started = useRef(false);
  /** Eltern probieren die Adresse gern selbst aus. Ohne Nachfrage wären sie danach abgemeldet. */
  const asks = user != null && user.role !== 'CHILD' && !agreed;

  const start = () => open.mutate(key, { onSuccess: () => navigate('/', { replace: true }) });
  useEffect(() => {
    if (started.current || !key || session.isPending || asks) return;
    started.current = true;
    start();
  });

  if (!key) return <Navigate to="/login" replace />;
  if (asks && !started.current) {
    return (
      <DoorCard guest noIndex>
        <KeyPicture person={user} />
        <DoorTitle accent="Kind." focus>Diese Adresse gehört einem</DoorTitle>
        <p className="fh-door-lead">Auf diesem Gerät ist {firstName(user.name)} angemeldet. Nach dem Wechsel brauchst du hier wieder dein Passwort.</p>
        <Button className="fh-door-cta" variant="contained" component={Link} to="/" replace>Bei {firstName(user.name)} bleiben</Button>
        <Button className="fh-door-quiet" startIcon={<LoginRounded />} onClick={() => setAgreed(true)}>Zum Kind wechseln</Button>
      </DoorCard>
    );
  }
  if (open.error instanceof ApiError && open.error.status === 410) {
    return (
      <DoorCard guest noIndex>
        <KeyPicture />
        <DoorTitle accent="nicht mehr." focus>Die Adresse passt</DoorTitle>
        <p className="fh-door-lead" role="status">Sag deinen Eltern Bescheid, sie haben eine neue für dich.</p>
        <p className="fh-door-note"><InfoOutlined /><span>Für Eltern: „Familie“ öffnen, das Kind antippen, dann „Ohne PIN“.</span></p>
        <Button className="fh-door-cta" variant="contained" component={Link} to="/login" replace>Zur Anmeldung</Button>
      </DoorCard>
    );
  }
  if (open.error) return <GateOffline guest onRetry={start} />;
  return <GateWaiting guest />;
}
