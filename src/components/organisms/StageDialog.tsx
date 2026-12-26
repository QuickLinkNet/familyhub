import { CloseRounded } from '@mui/icons-material';
import { Dialog, IconButton } from '@mui/material';
import type { ReactNode } from 'react';

interface StageDialogProps {
  label: string;
  className: string;
  onClose: () => void;
  children: ReactNode;
}

/** Ein Moment über der ganzen Seite: Kinosaal, gedeckter Tisch oder Kamera. */
export function StageDialog({ label, className, onClose, children }: StageDialogProps) {
  return (
    <Dialog open fullScreen onClose={onClose} aria-label={label} PaperProps={{ className }}>
      {children}
      <IconButton className="fh-stage-close" aria-label="Schließen" onClick={onClose}><CloseRounded /></IconButton>
    </Dialog>
  );
}
