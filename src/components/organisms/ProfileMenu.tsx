import { useState } from 'react';
import { HelpOutlineRounded, LogoutRounded, MoreHorizRounded, SettingsOutlined, TuneRounded, TvRounded } from '@mui/icons-material';
import { Divider, IconButton, ListItemIcon, Menu, MenuItem, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useLogout } from '../../features/auth/hooks/useAuth';
import { useCurrentUser } from '../../features/auth/hooks/useCurrentUser';
import { DisplaySetupDialog } from '../../features/wall/components/DisplaySetupDialog';
import type { MenuAction } from '../molecules/menuAction';

interface ProfileMenuProps {
  className?: string;
  size?: 'small' | 'medium';
  /** Aktionen der Seite, sie stehen über dem Profil. So braucht kein Kopf zweimal drei Punkte. */
  pageActions?: MenuAction[];
}

/** Die drei Punkte mit Einstellungen, Hilfe und Abmelden. Einmal gebaut für Seitenleiste und Seitenköpfe. */
export function ProfileMenu({ className, size, pageActions = [] }: ProfileMenuProps) {
  const navigate = useNavigate();
  const logout = useLogout();
  const { user } = useCurrentUser();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [displaySetupOpen, setDisplaySetupOpen] = useState(false);
  const close = () => setAnchor(null);
  const profileActions: MenuAction[] = [
    { label: 'Meine Einstellungen', Icon: TuneRounded, action: () => navigate('/settings') },
    { label: 'Familienboard einrichten', Icon: TvRounded, action: () => setDisplaySetupOpen(true) },
    { label: 'Hilfe & Anleitungen', Icon: HelpOutlineRounded, action: () => navigate('/help') },
    { label: 'Administration', Icon: SettingsOutlined, action: () => navigate('/admin'), visible: user?.role === 'ADMIN' },
    { label: 'Abmelden', Icon: LogoutRounded, action: () => logout.mutate() },
  ];
  const renderActions = (actions: MenuAction[]) => actions.filter(({ visible }) => visible !== false).map(({ label, Icon, action }) => (
    <MenuItem key={label} onClick={() => { close(); action(); }}><ListItemIcon><Icon fontSize="small" /></ListItemIcon>{label}</MenuItem>
  ));

  return (
    <>
      <IconButton className={className} size={size} aria-label={pageActions.length > 0 ? 'Seite und Profil' : 'Profilmenü öffnen'} aria-haspopup="menu" aria-expanded={anchor ? 'true' : undefined} disabled={logout.isPending} onClick={event => setAnchor(event.currentTarget)}><MoreHorizRounded /></IconButton>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={close} MenuListProps={{ 'aria-label': 'Profilaktionen' }}>
        {renderActions(pageActions)}
        {pageActions.length > 0 && <Divider />}
        {user && <Typography component="li" variant="overline" sx={{ display: 'block', px: 2, color: 'text.secondary' }}>Angemeldet: {user.name}</Typography>}
        {renderActions(profileActions)}
      </Menu>
      <DisplaySetupDialog open={displaySetupOpen} onClose={() => setDisplaySetupOpen(false)} />
    </>
  );
}
