import { useState, type ReactNode } from 'react';
import { Box, Drawer, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useLocation } from 'react-router-dom';
import { AppBottomNavigation } from '../components/organisms/AppBottomNavigation';
import { AppHeader } from '../components/organisms/AppHeader';
import { AppNavigation } from '../components/organisms/AppNavigation';
import { AtelierScene } from '../components/organisms/AtelierScene';
import { useAppearance } from './providers/AppearanceProvider';
import { useAuthSession, useLogout } from '../features/auth/hooks/useAuth';
import { useHealth } from '../features/health/hooks/useHealth';
import { useIdleWallMode } from '../features/wall/hooks/useIdleWallMode';
import { memberColors } from '../theme/memberPalette';

const drawerWidth = 264;

export function AppShell({ children }: { children: ReactNode }) {
  useIdleWallMode();
  const theme = useTheme();
  const { presetId } = useAppearance();
  const isAtelier = presetId === 'atelier';
  const isDesktop = useMediaQuery(theme.breakpoints.up('lg'));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const isTasksRoute = location.pathname === '/tasks';
  const isDashboardRoute = location.pathname === '/';
  const health = useHealth();
  const session = useAuthSession();
  const logout = useLogout();
  const user = session.data?.user ?? null;
  const presentationUser = (
    import.meta.env.DEV && new URLSearchParams(location.search).get('showcase') === '1'
      ? { name: 'Lena', color: memberColors[1] }
      : user
  );

  return <Box className={isAtelier ? 'fh-atelier-shell' : undefined} sx={{ minHeight: '100vh', bgcolor: 'background.default', pb: isAtelier ? { xs: 11, lg: 0 } : { xs: 9, md: 0 } }}>
    {isAtelier && <AtelierScene />}
    {!isTasksRoute && !(isAtelier && isDashboardRoute) && <AppHeader user={presentationUser} signingOut={logout.isPending} navigationOpen={drawerOpen} showNavigationTrigger={!isAtelier} onOpenNavigation={() => setDrawerOpen(true)} onSignOut={() => logout.mutate()} />}
    <Drawer variant={isDesktop ? 'permanent' : 'temporary'} open={isDesktop || drawerOpen} onClose={() => setDrawerOpen(false)} ModalProps={{ keepMounted: true }} slotProps={{ paper: { id: 'app-navigation' } }} sx={{ '& .MuiDrawer-paper': { width: drawerWidth, boxSizing: 'border-box', borderRight: '1px solid', borderColor: 'divider' } }}>
      <AppNavigation currentPath={location.pathname} systemReady={health.isSuccess} userRole={user?.role ?? null} user={user} atelier={isAtelier} onNavigate={() => setDrawerOpen(false)} />
    </Drawer>
    <Box id="main-content" component="main" tabIndex={-1} aria-label="Hauptinhalt" sx={{ ml: isAtelier ? { lg: `${drawerWidth}px` } : { md: `${drawerWidth}px` }, width: isAtelier ? { lg: `calc(100% - ${drawerWidth}px)` } : { md: `calc(100% - ${drawerWidth}px)` }, boxSizing: 'border-box', px: { xs: 2, sm: 3, lg: 'var(--fh-shell-gutter, clamp(24px, 2vw, 48px))' }, py: { xs: 3, md: 4 } }}>{children}</Box>
    <AppBottomNavigation currentPath={location.pathname} zIndex={theme.zIndex.appBar} />
  </Box>;
}
