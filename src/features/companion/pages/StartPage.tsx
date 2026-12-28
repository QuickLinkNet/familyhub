import { useEffect, useRef } from 'react';
import { InfoOutlined } from '@mui/icons-material';
import { Button } from '@mui/material';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { DoorTitle } from '../../../components/atoms/DoorTitle';
import { GateOffline, GateWaiting } from '../../../components/organisms/GateMessage';
import { DoorCard } from '../../../components/templates/DoorPage';
import { ApiError } from '../../../services/apiClient';
import { useAuthSession, useCreateStartKey, useOpenWithStartKey } from '../../auth/hooks/useAuth';
import { KeyPicture } from '../components/KeyPicture';
import { StartIcon } from '../components/StartIcon';
import { startAddress, startKeyFrom } from '../utils/homeScreenIcon';

/**
 * Das eigene Symbol eines Kindes. Mit Schlüssel in der Adresse öffnet die Seite sofort das Profil.
 * Ohne Schlüssel holt ein angemeldetes Kind sich einen und bekommt gezeigt, wie das Symbol entsteht.
 */
export function StartPage() {
  const { hash } = useLocation();
  const navigate = useNavigate();
  const user = useAuthSession().data?.user ?? null;
  const create = useCreateStartKey();
  const open = useOpenWithStartKey();
  /** Der Schlüssel, mit dem die Seite geöffnet wurde. Ein eben erst angelegter zählt nicht. */
  const key = useRef(startKeyFrom(hash)).current;
  const isKid = user?.role === 'CHILD';
  const started = useRef(false);

  const start = () => {
    if (key) open.mutate(key, { onSuccess: () => navigate('/', { replace: true }) });
    else if (isKid) create.mutate(undefined, { onSuccess: ({ key: fresh }) => navigate(startAddress(fresh), { replace: true }) });
  };
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    start();
  });

  if (!key && !isKid) return <Navigate to={user ? '/' : '/login'} replace />;
  if (create.data && user) return <DoorCard guest noIndex><StartIcon person={user} startKey={create.data.key} /></DoorCard>;
  const cause = open.error ?? create.error;
  if (cause instanceof ApiError && cause.status === 410) {
    return (
      <DoorCard guest noIndex>
        <KeyPicture />
        <DoorTitle accent="nicht mehr." focus>Das Symbol passt</DoorTitle>
        <p className="fh-door-lead" role="status">Melde dich einmal neu an, dann bekommst du ein neues.</p>
        <p className="fh-door-note"><InfoOutlined /><span>Das passiert nach einer neuen PIN oder wenn deine Eltern das Gerät abgemeldet haben.</span></p>
        <Button className="fh-door-cta" variant="contained" component={Link} to="/login" replace>Zur Anmeldung</Button>
      </DoorCard>
    );
  }
  if (cause) return <GateOffline guest onRetry={start} />;
  return <GateWaiting guest />;
}
