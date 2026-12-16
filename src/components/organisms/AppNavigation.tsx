import { useState, type MouseEvent } from 'react';
import { DashboardCustomizeRounded, HelpOutlineRounded, LogoutRounded, MoreHorizRounded, SearchRounded, TvRounded } from '@mui/icons-material';
import { Box, Chip, Divider, IconButton, List, ListItemButton, ListItemIcon, ListItemText, Menu, MenuItem, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { navigationItems } from '../../app/navigation';
import type { AuthRole } from '../../features/auth/types/auth';
import { useLogout } from '../../features/auth/hooks/useAuth';
import { DisplaySetupDialog } from '../../features/wall/components/DisplaySetupDialog';
import { PersonalizationDialog } from '../../features/preferences/components/PersonalizationDialog';
import { FamilyHubBrand } from '../atoms/FamilyHubBrand';
import { MemberAvatar } from '../atoms/MemberAvatar';
import { CountBadge } from '../atoms/CountBadge';
import { useNavigationCounts } from '../../app/useNavigationCounts';

interface AppNavigationProps {
  currentPath: string;
  systemReady: boolean;
  onNavigate: () => void;
  userRole: AuthRole | null;
  atelier?: boolean;
  user?: { id: string; name: string; color: string; role: AuthRole } | null;
}

const atelierGroups = [
  { label: 'Zuhause', paths: ['/', '/wall', '/calendar', '/memories'] },
  { label: 'Organisieren', paths: ['/tasks', '/shopping', '/lists', '/meals', '/notes'] },
  { label: 'Familie', paths: ['/school', '/household', '/goals', '/rewards', '/family', '/help', '/admin'] }
];

export function AppNavigation({ currentPath, systemReady, onNavigate, userRole, atelier = false, user = null }: AppNavigationProps) {
  const logout = useLogout();
  const [profileAnchor, setProfileAnchor] = useState<HTMLElement | null>(null);
  const [personalizationOpen, setPersonalizationOpen] = useState(false);
  const [displaySetupOpen, setDisplaySetupOpen] = useState(false);
  const isCurrent = (path: string) => currentPath === path || (path !== '/' && currentPath.startsWith(`${path}/`));
  const visibleItems = navigationItems.filter(item => item.roles === undefined || (userRole !== null && item.roles.includes(userRole)));
  const counts = useNavigationCounts(user?.id);
  const openProfileMenu = (event: MouseEvent<HTMLElement>) => setProfileAnchor(event.currentTarget);
  const closeProfileMenu = () => setProfileAnchor(null);
  const renderItem = (item: typeof navigationItems[number]) => <ListItemButton className="fh-atelier-nav-item" key={item.path} component={Link} to={item.path} selected={isCurrent(item.path)} aria-current={isCurrent(item.path) ? 'page' : undefined} onClick={onNavigate} sx={{ minHeight: 40, borderRadius: 2.5, mb: 0.25 }}>
    <ListItemIcon sx={{ minWidth: 42 }}>{item.icon}</ListItemIcon>
    <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: 650, fontSize: 14 }} />
    <CountBadge count={counts[item.path] ?? 0} />
  </ListItemButton>;
  return (
    <Box component="nav" aria-label="Hauptnavigation" sx={{ height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: 'transparent' }}>
      <Box className="fh-atelier-nav-brand" sx={{ p: 3 }}><FamilyHubBrand /></Box>
      {atelier && <Box className="fh-atelier-nav-search" role="search"><SearchRounded aria-hidden="true" />Suchen oder fragen … <kbd>Strg K</kbd></Box>}
      <Divider />
      <List sx={{ p: 1.5, flex: 1, overflowY: 'auto' }}>
        {atelier ? atelierGroups.map(group => <Box key={group.label} className="fh-atelier-nav-group"><Typography className="fh-atelier-nav-label" variant="overline">{group.label}</Typography>{group.paths.map(path => visibleItems.find(item => item.path === path)).filter(Boolean).map(item => renderItem(item!))}</Box>) : visibleItems.map(renderItem)}
      </List>
      {atelier && user && <Box className="fh-atelier-profile-tile"><MemberAvatar name={user.name} color={user.color} /><Box sx={{ minWidth: 0, flex: 1 }}><Typography fontWeight={800} noWrap>{user.name}</Typography><Typography variant="caption" color="text.secondary">{user.role === 'ADMIN' ? 'Elternteil · Admin' : user.role === 'PARENT' ? 'Elternteil' : 'Kind'}</Typography></Box><IconButton aria-label="Profilmenü öffnen" onClick={openProfileMenu} size="small"><MoreHorizRounded /></IconButton></Box>}
      {!atelier && <Box role="status" aria-live="polite" sx={{ mt: 'auto', p: 2.5 }}>
        <Chip size="small" color={systemReady ? 'success' : 'default'} label={systemReady ? 'System bereit' : 'System wird geprüft'} />
      </Box>}
      <Menu anchorEl={profileAnchor} open={Boolean(profileAnchor)} onClose={closeProfileMenu} MenuListProps={{ 'aria-label': 'Profilaktionen' }}>
        <MenuItem onClick={() => { closeProfileMenu(); setPersonalizationOpen(true); }}><ListItemIcon><DashboardCustomizeRounded fontSize="small" /></ListItemIcon>Ansicht &amp; Ruhezeiten</MenuItem>
        <MenuItem onClick={() => { closeProfileMenu(); setDisplaySetupOpen(true); }}><ListItemIcon><TvRounded fontSize="small" /></ListItemIcon>Familienboard einrichten</MenuItem>
        <MenuItem component={Link} to="/help" onClick={closeProfileMenu}><ListItemIcon><HelpOutlineRounded fontSize="small" /></ListItemIcon>Hilfe &amp; Anleitungen</MenuItem>
        <MenuItem onClick={() => { closeProfileMenu(); logout.mutate(); }} disabled={logout.isPending}><ListItemIcon><LogoutRounded fontSize="small" /></ListItemIcon>Abmelden</MenuItem>
      </Menu>
      <PersonalizationDialog open={personalizationOpen} onClose={() => setPersonalizationOpen(false)} />
      <DisplaySetupDialog open={displaySetupOpen} onClose={() => setDisplaySetupOpen(false)} />
    </Box>
  );
}
