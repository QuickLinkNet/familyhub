import { Button, Typography } from '@mui/material';
import { ResponsiveDialog } from './ResponsiveDialog';

interface ConfirmDialogProps {
  eyebrow: string;
  title: string;
  text: string;
  confirmLabel: string;
  keepLabel?: string;
  pending: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

/** Rückfrage vor etwas Endgültigem. Der Fokus liegt auf dem harmlosen Knopf. */
export function ConfirmDialog({ eyebrow, title, text, confirmLabel, keepLabel = 'Behalten', pending, onConfirm, onClose }: ConfirmDialogProps) {
  return (
    <ResponsiveDialog
      open
      width={500}
      eyebrow={eyebrow}
      title={title}
      onClose={pending ? () => undefined : onClose}
      actions={<>
        <Button className="is-start" color="error" disabled={pending} onClick={onConfirm}>{confirmLabel}</Button>
        <Button autoFocus variant="contained" disabled={pending} onClick={onClose}>{keepLabel}</Button>
      </>}
    >
      <Typography color="text.secondary" fontWeight={600}>{text}</Typography>
    </ResponsiveDialog>
  );
}
