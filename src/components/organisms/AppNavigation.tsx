import { Box, Chip, Divider, List, ListItemButton, ListItemIcon, ListItemText, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { navigationItems } from '../../app/navigation';
import type { AuthRole } from '../../features/auth/types/auth';

interface AppNavigationProps {
  currentPath: string;
  systemReady: boolean;
  onNavigate: () => void;
  userRole: AuthRole | null;
}

export function AppNavigation({ currentPath, systemReady, onNavigate, userRole }: AppNavigationProps) {
  const isCurrent = (path: string) => currentPath === path || (path !== '/' && currentPath.startsWith(`${path}/`));
  return (
    <Box component="nav" aria-label="Hauptnavigation" sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'background.paper' }}>
      <Box sx={{ p: 3 }}>
        <Typography component="p" variant="h5" color="primary">FamilyHub</Typography>
        <Typography variant="body2" color="text.secondary" mt={0.5}>Euer Alltag, gemeinsam.</Typography>
      </Box>
      <Divider />
      <List sx={{ p: 1.5 }}>
        {navigationItems.filter(item => item.roles === undefined || (userRole !== null && item.roles.includes(userRole))).map(item => (
          <ListItemButton
            key={item.path}
            component={Link}
            to={item.path}
            selected={isCurrent(item.path)}
            aria-current={isCurrent(item.path) ? 'page' : undefined}
            onClick={onNavigate}
            sx={{ minHeight: 52, borderRadius: 3, mb: 0.5 }}
          >
            <ListItemIcon sx={{ minWidth: 42 }}>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: 650 }} />
          </ListItemButton>
        ))}
      </List>
      <Box role="status" aria-live="polite" sx={{ mt: 'auto', p: 2.5 }}>
        <Chip size="small" color={systemReady ? 'success' : 'default'} label={systemReady ? 'System bereit' : 'System wird geprüft'} />
      </Box>
    </Box>
  );
}
