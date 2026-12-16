import { AddRounded, CalendarMonthRounded, ChecklistRounded, MenuBookRounded, MoreHorizRounded, PushPinRounded, QuizRounded, RestaurantMenuRounded, ShoppingCartRounded } from '@mui/icons-material';
import { BottomNavigation, BottomNavigationAction, Fab, ListItemIcon, ListItemText, Menu, MenuItem, Typography } from '@mui/material';
import { useState, type ComponentProps, type MouseEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { navigationItems } from '../../app/navigation';
import { useAppearance } from '../../app/providers/AppearanceProvider';

interface AppBottomNavigationProps {
  currentPath: string;
  zIndex: number;
}

function CreateAction({ showLabel: _showLabel, ...props }: ComponentProps<typeof Fab> & { showLabel?: boolean }) {
  return <Fab {...props} />;
}

export function AppBottomNavigation({ currentPath, zIndex }: AppBottomNavigationProps) {
  const { presetId } = useAppearance();
  const navigate = useNavigate();
  const atelier = presetId === 'atelier';
  const [moreAnchor, setMoreAnchor] = useState<HTMLElement | null>(null);
  const [createAnchor, setCreateAnchor] = useState<HTMLElement | null>(null);
  const mobileItems = navigationItems.filter(item => item.mobile);
  const currentIndex = mobileItems.findIndex(item => currentPath === item.path || (item.path !== '/' && currentPath.startsWith(`${item.path}/`)));
  const itemFor = (path: string) => navigationItems.find(item => item.path === path);
  const isActive = (path: string) => currentPath === path || (path !== '/' && currentPath.startsWith(`${path}/`));
  const primaryItems = [
    { path: '/', label: 'Heute', icon: itemFor('/')?.icon },
    { path: '/calendar', label: 'Kalender', icon: <CalendarMonthRounded /> },
    { path: '/tasks', label: 'Aufgaben', icon: <ChecklistRounded /> }
  ];
  const moreItems = navigationItems.filter(item => !primaryItems.some(primary => primary.path === item.path));
  const handleCreateClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (currentPath === '/notes') {
      navigate('/notes?compose=1');
      return;
    }
    setCreateAnchor(event.currentTarget);
  };

  if (atelier) {
    const tabletItems = [
      { path: '/', label: 'Heute', icon: itemFor('/')?.icon },
      { path: '/calendar', label: 'Kalender', icon: <CalendarMonthRounded /> },
      { path: '/tasks', label: 'Aufgaben', icon: <ChecklistRounded /> },
      { path: '/meals', label: 'Essen', icon: <RestaurantMenuRounded /> },
      { path: '/shopping', label: 'Einkauf', icon: <ShoppingCartRounded /> },
      { path: '/notes', label: 'Pinnwand', icon: <PushPinRounded /> },
    ];
    const tabletValue = tabletItems.findIndex(item => isActive(item.path));
    return (
      <>
        <BottomNavigation
          component="nav"
          aria-label="Mobile Hauptnavigation"
          className="fh-atelier-tabbar"
          showLabels
          value={isActive('/') ? 0 : isActive('/calendar') ? 1 : isActive('/tasks') ? 3 : 4}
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
          <BottomNavigationAction
            value={4}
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
          value={tabletValue >= 0 ? tabletValue : 6}
          sx={{ display: { xs: 'none', sm: 'flex', md: 'none' }, position: 'fixed', bottom: 0, left: 0, right: 0, zIndex }}
        >
          {tabletItems.map((item, index) => <BottomNavigationAction key={item.path} component={Link} to={item.path} value={index} label={item.label} icon={item.icon} aria-current={isActive(item.path) ? 'page' : undefined} />)}
          <BottomNavigationAction value={6} label="Mehr" icon={<MoreHorizRounded />} aria-haspopup="menu" aria-expanded={moreAnchor ? 'true' : undefined} onClick={event => setMoreAnchor(event.currentTarget)} />
        </BottomNavigation>
        <Menu anchorEl={createAnchor} open={Boolean(createAnchor)} onClose={() => setCreateAnchor(null)} aria-label="Neuer Eintrag">
          <Typography variant="overline" sx={{ px: 2, color: 'text.secondary' }}>Schnell hinzuf&uuml;gen</Typography>
          <MenuItem component={Link} to="/calendar?create=1" onClick={() => setCreateAnchor(null)}><ListItemIcon><CalendarMonthRounded fontSize="small" /></ListItemIcon><ListItemText primary="Neuer Termin" /></MenuItem>
          <MenuItem component={Link} to="/tasks?create=1" onClick={() => setCreateAnchor(null)}><ListItemIcon><ChecklistRounded fontSize="small" /></ListItemIcon><ListItemText primary="Neue Aufgabe" /></MenuItem>
          <MenuItem component={Link} to="/shopping" onClick={() => setCreateAnchor(null)}><ListItemIcon><ShoppingCartRounded fontSize="small" /></ListItemIcon><ListItemText primary="Einkauf öffnen" /></MenuItem>
          <MenuItem component={Link} to="/school?create=homework" onClick={() => setCreateAnchor(null)}><ListItemIcon><MenuBookRounded fontSize="small" /></ListItemIcon><ListItemText primary="Hausaufgabe" /></MenuItem>
          <MenuItem component={Link} to="/school?create=test" onClick={() => setCreateAnchor(null)}><ListItemIcon><QuizRounded fontSize="small" /></ListItemIcon><ListItemText primary="Test" /></MenuItem>
        </Menu>
        <Menu anchorEl={moreAnchor} open={Boolean(moreAnchor)} onClose={() => setMoreAnchor(null)} aria-label="Weitere Bereiche">
          <Typography variant="overline" sx={{ px: 2, color: 'text.secondary' }}>Weitere Bereiche</Typography>
          {moreItems.map(item => <MenuItem key={item.path} component={Link} to={item.path} onClick={() => setMoreAnchor(null)} selected={isActive(item.path)}><ListItemIcon>{item.icon}</ListItemIcon><ListItemText primary={item.label} /></MenuItem>)}
        </Menu>
      </>
    );
  }

  return (
    <BottomNavigation
      component="nav"
      aria-label="Mobile Hauptnavigation"
      showLabels
      value={currentIndex}
      sx={{ display: { md: 'none' }, position: 'fixed', bottom: 0, left: 0, right: 0, zIndex, boxShadow: 'var(--fh-shadow-floating)' }}
    >
      {mobileItems.map((item, index) => (
        <BottomNavigationAction key={item.path} component={Link} to={item.path} value={index} label={item.label} icon={item.icon} aria-current={currentPath === item.path || (item.path !== '/' && currentPath.startsWith(`${item.path}/`)) ? 'page' : undefined} />
      ))}
    </BottomNavigation>
  );
}
