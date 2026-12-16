import { ListItemIcon, ListItemText, Menu, MenuItem, useMediaQuery, useTheme, type SvgIconProps } from '@mui/material';
import { useRef, type ComponentType } from 'react';
import { ResponsiveDialog } from './ResponsiveDialog';

export interface MenuAction {
  label: string;
  Icon: ComponentType<SvgIconProps>;
  action: () => void;
  danger?: boolean;
  /** `false` blendet den Eintrag aus. */
  visible?: boolean;
}

interface ActionMenuProps {
  anchor: HTMLElement | null;
  eyebrow: string;
  title: string;
  actions: MenuAction[];
  onClose: () => void;
}

/** Weitere Aktionen: am Rechner ein Menü am Knopf, am Handy ein Blatt von unten. */
export function ActionMenu({ anchor, eyebrow, title, actions, onClose }: ActionMenuProps) {
  const mobile = useMediaQuery(useTheme().breakpoints.down('sm'));
  const chosen = useRef<(() => void) | null>(null);
  const choose = (action: () => void) => {
    onClose();
    if (mobile) action();
    else chosen.current = action;
  };
  // Erst ausführen, wenn das Menü zu ist: Sonst holt es sich den Fokus vom neuen Dialog zurück.
  const runChosen = () => {
    const action = chosen.current;
    chosen.current = null;
    action?.();
  };
  const entries = actions.filter(entry => entry.visible !== false).map(({ label, Icon, action, danger }) => (
    <MenuItem key={label} sx={danger ? { color: 'error.main' } : undefined} onClick={() => choose(action)}>
      <ListItemIcon sx={{ color: 'inherit' }}><Icon fontSize="small" /></ListItemIcon>
      <ListItemText primary={label} />
    </MenuItem>
  ));
  if (mobile) return anchor && <ResponsiveDialog open eyebrow={eyebrow} title={title} onClose={onClose}><div role="menu">{entries}</div></ResponsiveDialog>;
  return <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={onClose} TransitionProps={{ onExited: runChosen }} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}>{entries}</Menu>;
}
