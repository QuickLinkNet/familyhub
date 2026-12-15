import { UndoRounded } from '@mui/icons-material';
import { Button, Stack, Typography } from '@mui/material';
import type { CSSProperties } from 'react';

interface UndoToastProps {
  message: string | null;
  seconds: number;
  onUndo: () => void;
  error?: boolean;
  onPauseChange?: (paused: boolean) => void;
}

export function UndoToast({ message, seconds, onUndo, error = false, onPauseChange }: UndoToastProps) {
  if (!message) return null;
  const duration = Math.max(seconds, 5);
  return (
    <Stack className={`fh-undo-toast${error ? ' is-error' : ''}`} direction="row" alignItems="center" justifyContent="space-between" gap={2} role={error ? 'alert' : 'status'} onMouseEnter={() => onPauseChange?.(true)} onMouseLeave={() => onPauseChange?.(false)} onFocusCapture={() => onPauseChange?.(true)} onBlurCapture={() => onPauseChange?.(false)}>
      <span className="fh-undo-toast-ring" style={{ '--fh-undo-progress': `${seconds / duration * 360}deg` } as CSSProperties} aria-hidden="true" />
      <Typography>{message} · {seconds} Sekunden</Typography>
      {!error && <Button size="small" startIcon={<UndoRounded />} onClick={onUndo}>Rückgängig</Button>}
    </Stack>
  );
}
