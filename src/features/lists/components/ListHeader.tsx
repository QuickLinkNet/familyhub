import { DeleteOutlineRounded, EditRounded, MoreHorizRounded, ReplayRounded } from '@mui/icons-material';
import { IconButton, ListItemIcon, ListItemText, Menu, MenuItem, useMediaQuery, useTheme } from '@mui/material';
import { useState } from 'react';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import type { FamilyList } from '../types/familyList';

interface ListHeaderProps {
  list: FamilyList;
  onEdit: () => void;
  onRestart: () => void;
  onDelete: () => void;
}

/** Symbol, Name und Beschreibung. Das Menü sehen nur, die die Liste verwalten dürfen. */
export function ListHeader({ list, onEdit, onRestart, onDelete }: ListHeaderProps) {
  const mobile = useMediaQuery(useTheme().breakpoints.down('sm'));
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const close = () => setAnchor(null);
  const entries = [
    { label: 'Liste bearbeiten', Icon: EditRounded, action: onEdit, visible: true },
    { label: 'Alles wieder öffnen', Icon: ReplayRounded, action: onRestart, visible: list.items.some(item => item.isCompleted) },
    { label: 'Liste löschen', Icon: DeleteOutlineRounded, action: onDelete, visible: true, danger: true },
  ].filter(entry => entry.visible).map(({ label, Icon, action, danger }) => (
    <MenuItem key={label} sx={danger ? { color: 'error.main' } : undefined} onClick={() => { close(); action(); }}>
      <ListItemIcon sx={{ color: 'inherit' }}><Icon fontSize="small" /></ListItemIcon>
      <ListItemText primary={label} />
    </MenuItem>
  ));
  return (
    <header className="fh-notebook-head">
      <span aria-hidden="true">{list.icon}</span>
      <div>
        <h2>{list.name}</h2>
        {list.description && <p>{list.description}</p>}
      </div>
      {list.canManage && <IconButton aria-label="Liste verwalten" aria-haspopup="menu" onClick={event => setAnchor(event.currentTarget)}><MoreHorizRounded /></IconButton>}
      {mobile
        ? anchor && <ResponsiveDialog open eyebrow="Listen" title={list.name} onClose={close}><div role="menu">{entries}</div></ResponsiveDialog>
        : <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={close} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}>{entries}</Menu>}
    </header>
  );
}
