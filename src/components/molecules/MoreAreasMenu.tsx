import { ListItemIcon, ListItemText, Menu, MenuItem, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface MoreAreasMenuProps {
  anchor: HTMLElement | null;
  className?: string;
  items: ReadonlyArray<{ path: string; label: string; icon: ReactNode }>;
  isActive: (path: string) => boolean;
  onClose: () => void;
}

/** Klappt über „Mehr“ auf: alle Bereiche, die nicht in die untere Leiste passen. */
export function MoreAreasMenu({ anchor, className, items, isActive, onClose }: MoreAreasMenuProps) {
  return (
    <Menu
      className={className}
      anchorEl={anchor}
      open={Boolean(anchor)}
      anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      transformOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      aria-label="Weitere Bereiche"
      onClose={onClose}
    >
      <Typography component="li" role="presentation" variant="overline" sx={{ px: 2, color: 'text.secondary' }}>Weitere Bereiche</Typography>
      {items.map(({ path, label, icon }) => (
        <MenuItem key={path} component={Link} to={path} selected={isActive(path)} onClick={onClose}><ListItemIcon>{icon}</ListItemIcon><ListItemText primary={label} /></MenuItem>
      ))}
    </Menu>
  );
}
