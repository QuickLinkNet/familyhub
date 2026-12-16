import { DeleteOutlineRounded, EditRounded, MoreHorizRounded } from '@mui/icons-material';
import { IconButton, ListItemIcon, ListItemText, Menu, MenuItem } from '@mui/material';
import { useState, type MouseEvent } from 'react';

interface NoteActionsMenuProps {
  title: string;
  onEdit: () => void;
  onDelete: () => void;
}

export function NoteActionsMenu({ title, onEdit, onDelete }: NoteActionsMenuProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const close = () => setAnchor(null);
  const open = (event: MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    setAnchor(event.currentTarget);
  };
  const edit = () => {
    close();
    onEdit();
  };
  const remove = () => {
    close();
    onDelete();
  };

  return (
    <>
      <IconButton
        className="fh-note-actions-trigger"
        aria-label={`Aktionen für ${title}`}
        aria-haspopup="menu"
        aria-expanded={anchor ? 'true' : undefined}
        onClick={open}
      >
        <MoreHorizRounded />
      </IconButton>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={close} className="fh-note-actions-menu" onClick={event => event.stopPropagation()}>
        <MenuItem onClick={edit}>
          <ListItemIcon><EditRounded fontSize="small" /></ListItemIcon>
          <ListItemText>Bearbeiten</ListItemText>
        </MenuItem>
        <MenuItem className="fh-note-delete-action" onClick={remove}>
          <ListItemIcon><DeleteOutlineRounded fontSize="small" /></ListItemIcon>
          <ListItemText>Abnehmen</ListItemText>
        </MenuItem>
      </Menu>
    </>
  );
}
