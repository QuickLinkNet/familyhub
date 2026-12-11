import { Box, Chip, Divider, List, ListItemButton, ListItemIcon, ListItemText, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { navigationItems } from '../../app/navigation';
import type { AuthRole } from '../../features/auth/types/auth';
import { FamilyHubBrand } from '../atoms/FamilyHubBrand';
import { MemberAvatar } from '../atoms/MemberAvatar';

interface AppNavigationProps {
  currentPath: string;
  systemReady: boolean;
  onNavigate: () => void;
  userRole: AuthRole | null;
  atelier?: boolean;
  user?: { name: string; color: string; role: AuthRole } | null;
}

const atelierGroups = [
  { label: 'Zuhause', paths: ['/', '/wall', '/calendar', '/memories'] },
  { label: 'Organisieren', paths: ['/tasks', '/shopping', '/lists', '/meals', '/notes'] },
  { label: 'Familie', paths: ['/school', '/household', '/goals', '/rewards', '/family', '/help', '/admin'] }
];

export function AppNavigation({ currentPath, systemReady, onNavigate, userRole, atelier = false, user = null }: AppNavigationProps) {
  const isCurrent = (path: string) => currentPath === path || (path !== '/' && currentPath.startsWith(`${path}/`));
  const visibleItems = navigationItems.filter(item => item.roles === undefined || (userRole !== null && item.roles.includes(userRole)));
  const renderItem = (item: typeof navigationItems[number]) => <ListItemButton key={item.path} component={Link} to={item.path} selected={isCurrent(item.path)} aria-current={isCurrent(item.path) ? 'page' : undefined} onClick={onNavigate} sx={{ minHeight: 52, borderRadius: 3, mb: 0.5 }}>
    <ListItemIcon sx={{ minWidth: 42 }}>{item.icon}</ListItemIcon>
    <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: 650 }} />
  </ListItemButton>;
  return (
    <Box component="nav" aria-label="Hauptnavigation" sx={{ height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--fh-glass-bg)' }}>
      <Box sx={{ p: 3 }}><FamilyHubBrand /></Box>
      {atelier && <Box className="fh-atelier-nav-search" role="search">Suchen oder fragen … <kbd>Strg K</kbd></Box>}
      <Divider />
      <List sx={{ p: 1.5, flex: 1, overflowY: 'auto' }}>
        {atelier ? atelierGroups.map(group => <Box key={group.label} className="fh-atelier-nav-group"><Typography className="fh-atelier-nav-label" variant="overline">{group.label}</Typography>{group.paths.map(path => visibleItems.find(item => item.path === path)).filter(Boolean).map(item => renderItem(item!))}</Box>) : visibleItems.map(renderItem)}
      </List>
      {atelier && user && <Box className="fh-atelier-profile-tile"><MemberAvatar name={user.name} color={user.color} /><Box sx={{ minWidth: 0, flex: 1 }}><Typography fontWeight={800} noWrap>{user.name}</Typography><Typography variant="caption" color="text.secondary">{user.role === 'ADMIN' ? 'Elternteil · Admin' : user.role === 'PARENT' ? 'Elternteil' : 'Kind'}</Typography></Box></Box>}
      <Box role="status" aria-live="polite" sx={{ mt: 'auto', p: 2.5 }}>
        <Chip size="small" color={systemReady ? 'success' : 'default'} label={systemReady ? 'System bereit' : 'System wird geprüft'} />
      </Box>
    </Box>
  );
}
