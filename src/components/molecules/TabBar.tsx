import { AddRounded, MoreHorizRounded } from '@mui/icons-material';
import { BottomNavigation, BottomNavigationAction, Fab, ListItemIcon, ListItemText, Menu, MenuItem, Typography } from '@mui/material';
import { useState, type ComponentProps, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import type { NavigationItem } from '../../app/navigation';

interface TabBarProps {
  label: string;
  className?: string;
  currentPath: string;
  zIndex: number;
  tabs: readonly NavigationItem[];
  /** Alle erreichbaren Bereiche. Was nicht in der Leiste liegt, steht unter „Mehr“. */
  items: NavigationItem[];
  /** Mit Plus in der Mitte. */
  create?: { expanded: boolean; onClick: (event: MouseEvent<HTMLButtonElement>) => void };
}

const MORE = 'more';

/** `BottomNavigation` reicht `showLabel` an jedes Kind weiter, der runde Knopf kennt es nicht. */
function CreateAction({ showLabel: _showLabel, ...props }: ComponentProps<typeof Fab> & { showLabel?: boolean }) {
  return <Fab {...props} />;
}

/** Untere Leiste: Ziele, „Mehr“ ganz rechts und auf Wunsch das Plus genau in der Mitte. */
export function TabBar({ label, className = '', currentPath, zIndex, tabs, items, create }: TabBarProps) {
  const [moreAnchor, setMoreAnchor] = useState<HTMLElement | null>(null);
  const isActive = (path: string) => currentPath === path || (path !== '/' && currentPath.startsWith(`${path}/`));
  const moreItems = items.filter(item => !tabs.some(tab => tab.path === item.path));
  /** Auf einer unbekannten Adresse (404) ist nichts markiert. */
  const value = tabs.find(tab => isActive(tab.path))?.path ?? (moreItems.some(item => isActive(item.path)) ? MORE : false);
  const actions = [
    ...tabs.map(tab => <BottomNavigationAction key={tab.path} component={Link} to={tab.path} value={tab.path} label={tab.label} icon={tab.icon} aria-current={isActive(tab.path) ? 'page' : undefined} />),
    <BottomNavigationAction key={MORE} value={MORE} label="Mehr" icon={<MoreHorizRounded />} aria-haspopup="menu" aria-expanded={moreAnchor ? 'true' : undefined} onClick={event => setMoreAnchor(event.currentTarget)} />,
  ];
  if (create) {
    actions.splice(actions.length / 2, 0, (
      <CreateAction key="create" className="fh-atelier-tabbar-create" color="primary" aria-label="Neuer Eintrag" aria-haspopup="menu" aria-expanded={create.expanded ? 'true' : undefined} onClick={create.onClick}>
        <AddRounded />
      </CreateAction>
    ));
  }
  return (
    <>
      <BottomNavigation component="nav" aria-label={label} className={`fh-atelier-tabbar ${className}`.trim()} showLabels value={value} sx={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex }}>
        {actions}
      </BottomNavigation>
      <Menu anchorEl={moreAnchor} open={Boolean(moreAnchor)} onClose={() => setMoreAnchor(null)} aria-label="Weitere Bereiche">
        <Typography variant="overline" sx={{ px: 2, color: 'text.secondary' }}>Weitere Bereiche</Typography>
        {moreItems.map(item => <MenuItem key={item.path} component={Link} to={item.path} onClick={() => setMoreAnchor(null)} selected={isActive(item.path)}><ListItemIcon>{item.icon}</ListItemIcon><ListItemText primary={item.label} /></MenuItem>)}
      </Menu>
    </>
  );
}
