import { CloseRounded } from '@mui/icons-material';
import { Alert, Box, Dialog, DialogActions, DialogContent, Drawer, IconButton, Typography, useMediaQuery, useTheme } from '@mui/material';
import { useId, type FormEvent, type ReactNode } from 'react';
import { paletteAccent } from '../../theme/paletteAccent';

interface ResponsiveDialogProps {
  open: boolean;
  eyebrow?: string;
  title: ReactNode;
  /** Großes Symbol über dem Titel, der Kopf steht dann mittig. */
  symbol?: { icon: string; color?: string };
  /** Eigenes Bild statt des Symbols. */
  picture?: ReactNode;
  onClose: () => void;
  /** Macht den Dialog zum Formular. */
  onSubmit?: () => void;
  error?: string | null;
  actions?: ReactNode;
  width?: number;
  /** Für Dialoge mit eigenem Aufbau. */
  className?: string;
  /** Aus, wenn der Auslöser nach dem Schließen woanders steht und die Seite sonst dorthin springt. */
  restoreFocus?: boolean;
  children: ReactNode;
}

/** Ein Dialog für alle Seiten: ab 600 px ein Fenster, am Handy ein Blatt von unten. */
export function ResponsiveDialog({ open, eyebrow, title, symbol, picture, onClose, onSubmit, error, actions, width = 620, className = '', restoreFocus = true, children }: ResponsiveDialogProps) {
  const mobile = useMediaQuery(useTheme().breakpoints.down('sm'));
  const titleId = useId();
  const submit = onSubmit && ((event: FormEvent) => {
    event.preventDefault();
    event.stopPropagation();
    onSubmit();
  });
  const content = (
    <Box component={submit ? 'form' : 'div'} onSubmit={submit} className={`fh-dialog-body${symbol || picture ? ' is-centered' : ''}`}>
      <Box className="fh-dialog-head">
        <Box minWidth={0}>
          {picture}
          {symbol && <span className="fh-dialog-symbol" style={symbol.color ? paletteAccent(symbol.color).css : undefined} aria-hidden="true">{symbol.icon}</span>}
          {eyebrow && <Typography className="fh-page-eyebrow">{eyebrow}</Typography>}
          <Typography component="h2" id={titleId}>{title}</Typography>
        </Box>
        <IconButton aria-label="Schließen" onClick={onClose}><CloseRounded /></IconButton>
      </Box>
      <DialogContent>
        {error && <Alert severity="error" role="alert">{error}</Alert>}
        {children}
      </DialogContent>
      {actions && <DialogActions>{actions}</DialogActions>}
    </Box>
  );
  if (mobile) {
    return (
      <Drawer anchor="bottom" open={open} disableRestoreFocus={!restoreFocus} onClose={onClose} sx={{ zIndex: 'modal' }} PaperProps={{ className: `fh-dialog is-sheet ${className}`, role: 'dialog', 'aria-modal': true, 'aria-labelledby': titleId }}>
        {content}
      </Drawer>
    );
  }
  return (
    <Dialog open={open} disableRestoreFocus={!restoreFocus} onClose={onClose} aria-labelledby={titleId} maxWidth={false} PaperProps={{ className: `fh-dialog ${className}`, style: { width } }}>
      {content}
    </Dialog>
  );
}
