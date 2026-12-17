import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { GateOffline, GateWaiting } from '../../../components/organisms/GateMessage';
import { isGuestPath } from '../../navigation/utils/guestPaths';
import { useSetupStatus } from '../hooks/useSetup';

export function SetupGate() {
  const status = useSetupStatus();
  const location = useLocation();
  const guest = location.pathname === '/setup' || isGuestPath(location.pathname);

  if (status.isLoading) return <GateWaiting guest={guest} />;
  if (status.isError && !status.data) return <GateOffline guest={guest} onRetry={() => void status.refetch()} />;

  if (status.data?.required && location.pathname !== '/setup') {
    return <Navigate to="/setup" replace />;
  }

  if (!status.data?.required && location.pathname === '/setup') {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
