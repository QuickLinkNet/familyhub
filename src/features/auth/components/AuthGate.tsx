import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { GateOffline, GateWaiting } from '../../../components/organisms/GateMessage';
import { isGuestPath } from '../../navigation/utils/guestPaths';
import { useAuthSession } from '../hooks/useAuth';
import { DoorPassageProvider, useDoorPassage } from './DoorPassage';

function Gate() {
  const session = useAuthSession();
  const { held } = useDoorPassage();
  const location = useLocation();
  const onLoginPage = location.pathname === '/login';
  const guest = isGuestPath(location.pathname);

  if (session.isLoading) return <GateWaiting guest={guest} />;
  if (session.isError && !session.data) return <GateOffline guest={guest} onRetry={() => void session.refetch()} />;

  if (!session.data?.authenticated && !onLoginPage && !guest) {
    return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />;
  }

  if (session.data?.authenticated && onLoginPage && !held) {
    return <Navigate to={(location.state as { from?: string } | null)?.from ?? '/'} replace />;
  }

  return <Outlet />;
}

/** Lässt nur Angemeldete herein. Die Haustür schwingt über den Seitenwechsel hinweg auf. */
export function AuthGate() {
  return <DoorPassageProvider><Gate /></DoorPassageProvider>;
}
