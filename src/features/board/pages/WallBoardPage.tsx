import { TvRounded } from '@mui/icons-material';
import { Box, Button, Skeleton } from '@mui/material';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AppearanceScope } from '../../../app/providers/AppearanceProvider';
import { PageHeading } from '../../../components/molecules/PageHeading';
import { LoadErrorPanel } from '../../../components/molecules/StatePanel';
import { AtelierScene } from '../../../components/organisms/AtelierScene';
import { useIdleTimer } from '../../wall/hooks/useIdleTimer';
import { useIdleWallModeSettings } from '../../wall/hooks/useIdleWallModeSettings';
import { useScreenWakeLock } from '../../wall/hooks/useScreenWakeLock';
import { BoardEmpty } from '../components/BoardEmpty';
import { BoardSurface } from '../components/BoardSurface';
import { KidFilter } from '../components/BoardToolbar';
import { useBoardView } from '../hooks/useBoardView';
import { weekLabel } from '../utils/boardView';

/** So lange bleibt die Tafel ohne Berührung stehen, dann kommt das Familienboard zurück. */
const returnAfterMs = 3 * 60_000;

/** Tafel für den Wandbildschirm: ohne Menü und Kasten, vertrauliche Karten lässt der Server weg. */
export function WallBoardPage() {
  const { search } = useLocation();
  const navigate = useNavigate();
  const { settings } = useIdleWallModeSettings();
  useScreenWakeLock(settings.keepScreenAwake);
  const wallPath = `/wall${search}`;
  useIdleTimer({ timeoutMs: returnAfterMs, onIdle: () => navigate(wallPath, { replace: true }) });
  const view = useBoardView({ wall: true });
  const { week, kids, query } = view;
  return (
    <AppearanceScope presentation="wall">
      <Box className="fh-wall-magnets">
        <AtelierScene />
        <PageHeading
          eyebrow={week ? weekLabel(week.weekStart) : 'Wochentafel'}
          title="Unsere"
          accent="Tafel"
          actions={<>
            {kids.length > 1 && <KidFilter kids={kids} value={view.kid} onChange={view.setKid} />}
            <Button component={Link} to={wallPath} variant="outlined" startIcon={<TvRounded />}>Familienboard</Button>
          </>}
        />
        {query.isError && !week && <LoadErrorPanel description="Die Tafel konnte nicht geladen werden." onRetry={() => void query.refetch()} />}
        {query.isLoading && <Skeleton variant="rounded" height="100%" aria-label="Tafel wird geladen" />}
        {week && <BoardSurface view={view} empty={<BoardEmpty view={view} />} />}
      </Box>
    </AppearanceScope>
  );
}
