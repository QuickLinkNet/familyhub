import { useState, type ReactNode } from 'react';
import { HelpOutlineRounded, LogoutRounded, MoreHorizRounded, SettingsOutlined, TuneRounded, TvRounded } from '@mui/icons-material';
import { Divider, IconButton, ListItemIcon, Menu, MenuItem } from '@mui/material';
import { Link } from 'react-router-dom';
import { useLogout } from '../../features/auth/hooks/useAuth';
import { useCurrentUser } from '../../features/auth/hooks/useCurrentUser';
import { DisplaySetupDialog } from '../../features/wall/components/DisplaySetupDialog';

interface MenuAction {
  label: string;
  icon: ReactNode;
  /** Ziel einer Seite oder eine Aktion. */
  to?: string;
  onSelect?: () => void;
  disabled?: boolean;
}

interface ProfileMenuProps {
  label?: string;
  className?: string;
  size?: 'small' | 'medium';
  /** Aktionen der Seite, sie stehen über dem Profil. So braucht kein Kopf zweimal drei Punkte. */
  pageActions?: MenuAction[];
}

/** Die drei Punkte mit Einstellungen, Hilfe und Abmelden. Einmal gebaut für Seitenleiste, Kopfzeile und Seitenköpfe. */
export function ProfileMenu({ label = 'Profilmenü öffnen', className, size, pageActions = [] }: ProfileMenuProps) {
  const logout = useLogout();
  const { user } = useCurrentUser();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [displaySetupOpen, setDisplaySetupOpen] = useState(false);
  const close = () => setAnchor(null);
  const profileActions: MenuAction[] = [
    { label: 'Meine Einstellungen', icon: <TuneRounded fontSize="small" />, to: '/settings' },
    { label: 'Familienboard einrichten', icon: <TvRounded fontSize="small" />, onSelect: () => setDisplaySetupOpen(true) },
    { label: 'Hilfe & Anleitungen', icon: <HelpOutlineRounded fontSize="small" />, to: '/help' },
    ...(user?.role === 'ADMIN' ? [{ label: 'Administration', icon: <SettingsOutlined fontSize="small" />, to: '/admin' }] : []),
    { label: 'Abmelden', icon: <LogoutRounded fontSize="small" />, onSelect: () => logout.mutate(), disabled: logout.isPending },
  ];
  const renderAction = ({ label: text, icon, to, onSelect, disabled }: MenuAction) => (
    <MenuItem key={text} {...(to && { component: Link, to })} disabled={disabled} onClick={() => { close(); onSelect?.(); }}>
      <ListItemIcon>{icon}</ListItemIcon>{text}
    </MenuItem>
  );

  return (
    <>
      <IconButton className={className} size={size} aria-label={label} aria-haspopup="menu" aria-expanded={anchor ? 'true' : undefined} onClick={event => setAnchor(event.currentTarget)}><MoreHorizRounded /></IconButton>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={close} MenuListProps={{ 'aria-label': pageActions.length > 0 ? 'Seite und Profil' : 'Profilaktionen' }}>
        {pageActions.map(renderAction)}
        {pageActions.length > 0 && <Divider />}
        {profileActions.map(renderAction)}
      </Menu>
      <DisplaySetupDialog open={displaySetupOpen} onClose={() => setDisplaySetupOpen(false)} />
    </>
  );
}
