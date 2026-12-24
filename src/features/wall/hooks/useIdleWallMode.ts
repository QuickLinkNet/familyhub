import { useLocation, useNavigate } from 'react-router-dom';
import { idleWallReturnPathKey } from '../services/idleWallModeStore';
import { useIdleTimer } from './useIdleTimer';
import { useIdleWallModeSettings } from './useIdleWallModeSettings';

function timeoutInMilliseconds(minutes: number, search: string) {
  if (import.meta.env.DEV) {
    const qaTimeout = Number(new URLSearchParams(search).get('idleQaMs'));
    if (Number.isFinite(qaTimeout) && qaTimeout >= 250) return qaTimeout;
  }
  return minutes * 60_000;
}

/** Wechselt nach der eingestellten Ruhezeit in den Wandmodus und merkt sich die Seite für den Rückweg. */
export function useIdleWallMode() {
  const { settings } = useIdleWallModeSettings();
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  useIdleTimer({
    enabled: settings.enabled,
    timeoutMs: timeoutInMilliseconds(settings.timeoutMinutes, search),
    resetKey: `${pathname}${search}`,
    onIdle: () => {
      sessionStorage.setItem(idleWallReturnPathKey, `${pathname}${search}`);
      navigate('/wall?source=idle', { replace: true });
    },
  });
}
