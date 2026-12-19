import type { ReactNode } from 'react';
import { Box, Drawer, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useLocation } from 'react-router-dom';
import { AppBottomNavigation } from '../components/organisms/AppBottomNavigation';
import { AppHeader } from '../components/organisms/AppHeader';
import { AppNavigation } from '../components/organisms/AppNavigation';
import { AtelierScene } from '../components/organisms/AtelierScene';
import { useAuthSession, useLogout } from '../features/auth/hooks/useAuth';
import { KidNav } from '../features/kid-home/components/KidNav';
import { KidTabBar } from '../features/kid-home/components/KidTabBar';
import { useIdleWallMode } from '../features/wall/hooks/useIdleWallMode';
import { memberColors } from '../theme/memberPalette';

const drawerWidth = 264;

export function AppShell({ children }: { children: ReactNode }) {
  useIdleWallMode();
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('lg'));
  const location = useLocation();
  const isTasksRoute = location.pathname === '/tasks';
  const isDashboardRoute = location.pathname === '/';
  const session = useAuthSession();
  const logout = useLogout();
  const user = session.data?.user ?? null;
  /** Kinder bekommen ein eigenes, kleines Menü (Spec 22). Der Server prüft Rechte wie bisher. */
  const isKid = user?.role === 'CHILD';
  const presentationUser = (
    import.meta.env.DEV && new URLSearchParams(location.search).get('showcase') === '1'
      ? { name: 'Lena', color: memberColors[1] }
      : user
  );

  return <Box className="fh-atelier-shell" sx={{ minHeight: '100vh', bgcolor: 'background.default', pb: { xs: 11, lg: 0 } }}>
    <AtelierScene />
    {!isKid && !isTasksRoute && !isDashboardRoute && <AppHeader user={presentationUser} signingOut={logout.isPending} onSignOut={() => logout.mutate()} />}
    {isDesktop && <Drawer variant="permanent" open slotProps={{ paper: { id: 'app-navigation' } }} sx={{ '& .MuiDrawer-paper': { width: drawerWidth, boxSizing: 'border-box', borderRight: '1px solid', borderColor: 'divider' } }}>
      {isKid ? <KidNav currentPath={location.pathname} user={user} /> : <AppNavigation currentPath={location.pathname} userRole={user?.role ?? null} user={user} />}
    </Drawer>}
    <Box id="main-content" component="main" tabIndex={-1} aria-label="Hauptinhalt" sx={{ ml: { lg: `${drawerWidth}px` }, width: { lg: `calc(100% - ${drawerWidth}px)` }, boxSizing: 'border-box', px: { xs: 2, sm: 3, lg: 'var(--fh-shell-gutter, clamp(24px, 2vw, 48px))' }, py: { xs: 3, md: 4 } }}>{children}</Box>
    {isKid ? <KidTabBar currentPath={location.pathname} zIndex={theme.zIndex.appBar} /> : <AppBottomNavigation currentPath={location.pathname} zIndex={theme.zIndex.appBar} />}
  </Box>;
}
