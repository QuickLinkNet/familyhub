import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { GateOffline, GateWaiting } from '../../../components/organisms/GateMessage';
import { isGuestPath } from '../../navigation/utils/guestPaths';
import { useAuthSession } from '../hooks/useAuth';

export function AuthGate() {
  const session = useAuthSession();
  const location = useLocation();
  const onLoginPage = location.pathname === '/login';
  const guest = isGuestPath(location.pathname);

  if (session.isLoading) return <GateWaiting guest={guest} />;
  if (session.isError && !session.data) return <GateOffline guest={guest} onRetry={() => void session.refetch()} />;

  if (!session.data?.authenticated && !onLoginPage && !guest) {
    return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />;
  }

  if (session.data?.authenticated && onLoginPage) {
    return <Navigate to={(location.state as { from?: string } | null)?.from ?? '/'} replace />;
  }

  return <Outlet />;
}
