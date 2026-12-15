import { UndoRounded } from '@mui/icons-material';
import { Button, Stack, Typography } from '@mui/material';

interface UndoToastProps {
  message: string | null;
  seconds?: number;
  onUndo: () => void;
  error?: boolean;
}

export function UndoToast({ message, seconds, onUndo, error = false }: UndoToastProps) {
  if (!message) return null;
  return (
    <Stack className={`fh-undo-toast${error ? ' is-error' : ''}`} direction="row" alignItems="center" justifyContent="space-between" gap={2} role={error ? 'alert' : 'status'}>
      <Typography>{message}{!error && seconds !== undefined ? ` · ${seconds} Sekunden` : ''}</Typography>
      {!error && <Button size="small" startIcon={<UndoRounded />} onClick={onUndo}>Rückgängig</Button>}
    </Stack>
  );
}
