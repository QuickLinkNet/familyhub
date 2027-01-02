import { TvRounded } from '@mui/icons-material';
import { Box, Button, Skeleton } from '@mui/material';
import type { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AppearanceScope } from '../../../app/providers/AppearanceProvider';
import { PageHeading } from '../../../components/molecules/PageHeading';
import { LoadErrorPanel } from '../../../components/molecules/StatePanel';
import { AtelierScene } from '../../../components/organisms/AtelierScene';
import { useScreenWakeLock } from '../../../hooks/useScreenWakeLock';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { useIdleTimer } from '../../wall/hooks/useIdleTimer';
import { useIdleWallModeSettings } from '../../wall/hooks/useIdleWallModeSettings';
import { BoardSideSwitch } from './BoardSideSwitch';

/** So lange bleibt die Tafel ohne Berührung stehen, dann kommt das Familienboard zurück. */
const returnAfterMs = 3 * 60_000;

interface WallBoardFrameProps {
  eyebrow: string;
  accent: string;
  /** Filter oder Wochenwahl neben dem Titel. */
  tools?: ReactNode;
  query: { isError: boolean; isLoading: boolean; refetch: () => unknown };
  hasData: boolean;
  children: ReactNode;
}

/** Rahmen für beide Seiten der Tafel am Wandbildschirm: Kopf, Umschalter, Rückkehr zum Familienboard. */
export function WallBoardFrame({ eyebrow, accent, tools, query, hasData, children }: WallBoardFrameProps) {
  const { search } = useLocation();
  const navigate = useNavigate();
  const { isAdult } = useCurrentUser();
  const { settings } = useIdleWallModeSettings();
  useScreenWakeLock(settings.keepScreenAwake);
  const kept = new URLSearchParams(search);
  kept.delete('seite');
  const wallPath = `/wall${kept.size ? `?${kept}` : ''}`;
  useIdleTimer({ timeoutMs: returnAfterMs, onIdle: () => navigate(wallPath, { replace: true }) });
  return (
    <AppearanceScope presentation="wall">
      <Box className="fh-wall-magnets">
        <AtelierScene />
        <PageHeading
          eyebrow={eyebrow}
          title="Unsere"
          accent={accent}
          actions={<>
            {isAdult && <BoardSideSwitch />}
            {tools}
            <Button component={Link} to={wallPath} variant="outlined" startIcon={<TvRounded />}>Familienboard</Button>
          </>}
        />
        {query.isError && !hasData && <LoadErrorPanel description="Die Tafel konnte nicht geladen werden." onRetry={() => void query.refetch()} />}
        {query.isLoading && <Skeleton variant="rounded" height="100%" aria-label="Tafel wird geladen" />}
        {children}
      </Box>
    </AppearanceScope>
  );
}
