import { AddRounded, CalendarMonthRounded, ChecklistRounded, MoreHorizRounded, PushPinRounded, RestaurantMenuRounded, ShoppingCartRounded, SportsEsportsRounded, StarRounded } from '@mui/icons-material';
import { BottomNavigation, BottomNavigationAction, Fab, ListItemIcon, ListItemText, Menu, MenuItem, Typography } from '@mui/material';
import { useState, type ComponentProps, type MouseEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { navigationItems, visibleNavigation } from '../../app/navigation';
import { useCurrentUser } from '../../features/auth/hooks/useCurrentUser';
import { QuickCreateMenu } from './QuickCreateMenu';

interface AppBottomNavigationProps {
  currentPath: string;
  zIndex: number;
}

function CreateAction({ showLabel: _showLabel, ...props }: ComponentProps<typeof Fab> & { showLabel?: boolean }) {
  return <Fab {...props} />;
}

export function AppBottomNavigation({ currentPath, zIndex }: AppBottomNavigationProps) {
  const navigate = useNavigate();
  const { user } = useCurrentUser();
  const [moreAnchor, setMoreAnchor] = useState<HTMLElement | null>(null);
  const [createAnchor, setCreateAnchor] = useState<HTMLElement | null>(null);
  const itemFor = (path: string) => navigationItems.find(item => item.path === path);
  const isActive = (path: string) => currentPath === path || (path !== '/' && currentPath.startsWith(`${path}/`));
  const primaryItems = [
    { path: '/', label: 'Heute', icon: itemFor('/')?.icon },
    { path: '/calendar', label: 'Kalender', icon: <CalendarMonthRounded /> },
    { path: '/tasks', label: 'Aufgaben', icon: <ChecklistRounded /> },
    { path: '/board', label: 'Tafel', icon: <StarRounded /> }
  ];
  const moreItems = visibleNavigation(user?.role).filter(item => !primaryItems.some(primary => primary.path === item.path));
  const handleCreateClick = (event: MouseEvent<HTMLButtonElement>) => {
    const direct = isActive('/cinema') ? '/cinema?create=1' : { '/notes': '/notes?compose=1', '/board': '/board?create=1' }[currentPath];
    if (direct) {
      navigate(direct);
      return;
    }
    setCreateAnchor(event.currentTarget);
  };

  const tabletItems = [
    { path: '/', label: 'Heute', icon: itemFor('/')?.icon },
    { path: '/calendar', label: 'Kalender', icon: <CalendarMonthRounded /> },
    { path: '/tasks', label: 'Aufgaben', icon: <ChecklistRounded /> },
    { path: '/board', label: 'Tafel', icon: <StarRounded /> },
    { path: '/meals', label: 'Essen', icon: <RestaurantMenuRounded /> },
    { path: '/shopping', label: 'Einkauf', icon: <ShoppingCartRounded /> },
    { path: '/notes', label: 'Pinnwand', icon: <PushPinRounded /> },
    { path: '/games', label: 'Spiele', icon: <SportsEsportsRounded /> },
  ];
  /** Auf einer unbekannten Adresse (404) ist nichts markiert. */
  const inMore = moreItems.some(item => isActive(item.path));
  const tabletValue = tabletItems.findIndex(item => isActive(item.path));
  return (
    <>
      <BottomNavigation
        component="nav"
        aria-label="Mobile Hauptnavigation"
        className="fh-atelier-tabbar"
        showLabels
        value={isActive('/') ? 0 : isActive('/calendar') ? 1 : isActive('/tasks') ? 3 : isActive('/board') ? 4 : inMore ? 5 : false}
        sx={{ display: { xs: 'flex', sm: 'none' }, position: 'fixed', bottom: 0, left: 0, right: 0, zIndex }}
      >
        <BottomNavigationAction component={Link} to="/" value={0} label="Heute" icon={primaryItems[0].icon} aria-current={isActive('/') ? 'page' : undefined} />
        <BottomNavigationAction component={Link} to="/calendar" value={1} label="Kalender" icon={primaryItems[1].icon} aria-current={isActive('/calendar') ? 'page' : undefined} />
        <CreateAction
          className="fh-atelier-tabbar-create"
          color="primary"
          aria-label="Neuer Eintrag"
          aria-haspopup="menu"
          aria-expanded={createAnchor ? 'true' : undefined}
          onClick={handleCreateClick}
        >
          <AddRounded />
        </CreateAction>
        <BottomNavigationAction component={Link} to="/tasks" value={3} label="Aufgaben" icon={primaryItems[2].icon} aria-current={isActive('/tasks') ? 'page' : undefined} />
        <BottomNavigationAction component={Link} to="/board" value={4} label="Tafel" icon={primaryItems[3].icon} aria-current={isActive('/board') ? 'page' : undefined} />
        <BottomNavigationAction
          value={5}
          label="Mehr"
          icon={<MoreHorizRounded />}
          aria-haspopup="menu"
          aria-expanded={moreAnchor ? 'true' : undefined}
          onClick={event => setMoreAnchor(event.currentTarget)}
        />
      </BottomNavigation>
      <BottomNavigation
        component="nav"
        aria-label="Tablet Hauptnavigation"
        className="fh-atelier-tabbar fh-atelier-tabbar-tablet"
        showLabels
        value={tabletValue >= 0 ? tabletValue : inMore ? tabletItems.length : false}
        sx={{ display: { xs: 'none', sm: 'flex', md: 'none' }, position: 'fixed', bottom: 0, left: 0, right: 0, zIndex }}
      >
        {tabletItems.map((item, index) => <BottomNavigationAction key={item.path} component={Link} to={item.path} value={index} label={item.label} icon={item.icon} aria-current={isActive(item.path) ? 'page' : undefined} />)}
        <BottomNavigationAction value={tabletItems.length} label="Mehr" icon={<MoreHorizRounded />} aria-haspopup="menu" aria-expanded={moreAnchor ? 'true' : undefined} onClick={event => setMoreAnchor(event.currentTarget)} />
      </BottomNavigation>
      <QuickCreateMenu anchor={createAnchor} onClose={() => setCreateAnchor(null)} />
      <Menu anchorEl={moreAnchor} open={Boolean(moreAnchor)} onClose={() => setMoreAnchor(null)} aria-label="Weitere Bereiche">
        <Typography variant="overline" sx={{ px: 2, color: 'text.secondary' }}>Weitere Bereiche</Typography>
        {moreItems.map(item => <MenuItem key={item.path} component={Link} to={item.path} onClick={() => setMoreAnchor(null)} selected={isActive(item.path)}><ListItemIcon>{item.icon}</ListItemIcon><ListItemText primary={item.label} /></MenuItem>)}
      </Menu>
    </>
  );
}
