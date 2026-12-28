import { useEffect, useRef } from 'react';
import { LockRounded, SearchRounded } from '@mui/icons-material';
import { Box, Divider, List, ListItemButton, ListItemIcon, ListItemText, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { visibleNavigation, type NavigationItem } from '../../app/navigation';
import type { AuthRole } from '../../features/auth/types/auth';
import { FamilyHubBrand } from '../atoms/FamilyHubBrand';
import { MemberAvatar } from '../atoms/MemberAvatar';
import { CountBadge } from '../atoms/CountBadge';
import { useNavigationCounts } from '../../app/useNavigationCounts';
import { ProfileMenu } from './ProfileMenu';

interface AppNavigationProps {
  currentPath: string;
  userRole: AuthRole | null;
  user?: { id: string; name: string; color: string; role: AuthRole } | null;
}

const groups = [
  { label: 'Zuhause', paths: ['/', '/wall', '/calendar', '/memories'] },
  { label: 'Organisieren', paths: ['/board', '/tasks', '/shopping', '/lists', '/meals', '/notes'] },
  { label: 'Familie', paths: ['/school', '/household', '/goals', '/rewards', '/family'] },
  { label: 'Freizeit', paths: ['/games', '/music', '/cinema'] }
];

export function AppNavigation({ currentPath, userRole, user = null }: AppNavigationProps) {
  // Auf niedrigen Bildschirmen scrollt das Menü: Der aktive Punkt bleibt im Bild.
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => { list.current?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' }); }, [currentPath]);
  const isCurrent = (path: string) => currentPath === path || (path !== '/' && currentPath.startsWith(`${path}/`));
  const visibleItems = visibleNavigation(userRole);
  const counts = useNavigationCounts(user?.id);
  const renderItem = (item: NavigationItem) => <ListItemButton className="fh-atelier-nav-item" key={item.path} component={Link} to={item.path} selected={isCurrent(item.path)} aria-current={isCurrent(item.path) ? 'page' : undefined} sx={{ minHeight: 40, borderRadius: 2.5, mb: 0.25 }}>
    <ListItemIcon sx={{ minWidth: 42 }}>{item.icon}</ListItemIcon>
    <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: 650, fontSize: 14 }} />
    <CountBadge count={counts[item.path] ?? 0} />
    {item.isPrivate && <LockRounded className="fh-nav-lock" titleAccess="Nur für Erwachsene" />}
  </ListItemButton>;
  return (
    <Box component="nav" aria-label="Hauptnavigation" sx={{ height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: 'transparent' }}>
      <Box className="fh-atelier-nav-brand" sx={{ p: 3 }}><FamilyHubBrand /></Box>
      <Box className="fh-atelier-nav-search" role="search"><SearchRounded aria-hidden="true" />Suchen oder fragen … <kbd>Strg K</kbd></Box>
      <Divider />
      <List ref={list} sx={{ p: 1.5, flex: 1, overflowY: 'auto', scrollPaddingBlock: '28px' }}>
        {groups.map(group => <Box key={group.label} className="fh-atelier-nav-group"><Typography className="fh-atelier-nav-label" variant="overline">{group.label}</Typography>{group.paths.map(path => visibleItems.find(item => item.path === path)).filter(Boolean).map(item => renderItem(item!))}</Box>)}
      </List>
      {user && <Box className={`fh-atelier-profile-tile${['/settings', '/help', '/admin'].some(isCurrent) ? ' is-current' : ''}`}><MemberAvatar name={user.name} color={user.color} /><Box sx={{ minWidth: 0, flex: 1 }}><Typography fontWeight={800} noWrap>{user.name}</Typography><Typography variant="caption" color="text.secondary">{user.role === 'ADMIN' ? 'Elternteil · Admin' : user.role === 'PARENT' ? 'Elternteil' : 'Kind'}</Typography></Box><ProfileMenu size="small" /></Box>}
    </Box>
  );
}
