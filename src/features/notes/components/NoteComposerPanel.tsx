import { useEffect, useRef } from 'react';
import { Box, Dialog, Drawer, useMediaQuery, useTheme } from '@mui/material';
import type { FamilyNote } from '../types/familyNote';
import { NoteComposer } from './NoteComposer';

interface NoteComposerPanelProps {
  open: boolean;
  note: FamilyNote | null;
  defaultTitle?: string;
  defaultIcon?: string;
  onClose: () => void;
  onRequestDelete?: (note: FamilyNote) => void;
}

export function NoteComposerPanel({ open, note, defaultTitle, defaultIcon, onClose, onRequestDelete }: NoteComposerPanelProps) {
  const theme = useTheme();
  const mobile = useMediaQuery(theme.breakpoints.down('sm'));
  const tablet = useMediaQuery(theme.breakpoints.between('sm', 'lg'));
  const docked = open && !mobile && !tablet;
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    if (!docked) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) close.current();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [docked]);

  const composer = (
    <NoteComposer
      note={note}
      defaultTitle={defaultTitle}
      defaultIcon={defaultIcon}
      onClose={onClose}
      onRequestDelete={onRequestDelete}
    />
  );

  if (!open) return null;

  if (mobile) {
    return (
      <Drawer
        anchor="bottom"
        open={open}
        onClose={onClose}
        className="fh-note-composer-sheet"
        PaperProps={{ role: 'dialog', 'aria-label': note ? 'Zettel bearbeiten' : 'Neuer Zettel' }}
      >
        {composer}
      </Drawer>
    );
  }
  if (tablet) {
    return (
      <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" className="fh-note-composer-dialog" aria-labelledby="note-composer-title">
        {composer}
      </Dialog>
    );
  }
  return (
    <Box
      component="aside"
      className="fh-note-composer-panel"
      role="dialog"
      aria-label={note ? 'Zettel bearbeiten' : 'Neuer Zettel'}
    >
      {composer}
    </Box>
  );
}
