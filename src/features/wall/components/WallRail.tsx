import { FullscreenRounded, MoreHorizRounded } from '@mui/icons-material';
import { Box, ButtonBase, ListItemIcon, ListItemText, Menu, MenuItem } from '@mui/material';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { navigationItems } from '../../../app/navigation';
import { FamilyHubBrand } from '../../../components/atoms/FamilyHubBrand';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';

const railPaths = ['/board', '/calendar', '/tasks', '/meals', '/shopping', '/notes', '/rewards'];
const shortLabels: Record<string, string> = { '/meals': 'Essen' };
/** Bereiche mit einer eigenen Ansicht für den Wandbildschirm. */
const wallViews: Record<string, string> = { '/board': '/wall/board' };

async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch { /* Vollbild ist eine optionale Browser-Funktion. */ }
}

/** Navigation am linken Rand: die wichtigsten Bereiche, alles Weitere unter „Mehr“. */
export function WallRail() {
  const { user } = useCurrentUser();
  const { search } = useLocation();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const allowed = navigationItems.filter(item => !item.roles || (user && item.roles.includes(user.role)));
  const main = railPaths.flatMap(path => allowed.filter(item => item.path === path));
  const rest = allowed.filter(item => item.path !== '/wall' && !railPaths.includes(item.path));
  const today = navigationItems.find(item => item.path === '/');
  return (
    <Box component="nav" className="fh-glass fh-wall-rail" aria-label="Bereiche">
      <Link to="/" aria-label="Zur Übersicht"><FamilyHubBrand compact markSize={46} /></Link>
      <span className="fh-wall-rail-item is-active" aria-current="page">{today?.icon}Heute</span>
      {main.map(item => <ButtonBase key={item.path} className="fh-wall-rail-item" component={Link} to={wallViews[item.path] ? `${wallViews[item.path]}${search}` : item.path}>{item.icon}{shortLabels[item.path] ?? item.label}</ButtonBase>)}
      <ButtonBase className="fh-wall-rail-item is-more" aria-haspopup="menu" onClick={event => setAnchor(event.currentTarget)}><MoreHorizRounded />Mehr</ButtonBase>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
        <MenuItem onClick={() => { setAnchor(null); void toggleFullscreen(); }}><ListItemIcon><FullscreenRounded /></ListItemIcon><ListItemText primary="Vollbild" /></MenuItem>
        {rest.map(item => <MenuItem key={item.path} component={Link} to={item.path}><ListItemIcon>{item.icon}</ListItemIcon><ListItemText primary={item.label} /></MenuItem>)}
      </Menu>
    </Box>
  );
}
