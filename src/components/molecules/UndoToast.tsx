import { UndoRounded } from '@mui/icons-material';
import { Button, Portal, Stack, Typography } from '@mui/material';
import { useRef, type CSSProperties, type ReactNode } from 'react';

interface UndoToastProps {
  message: ReactNode;
  seconds?: number;
  /** Ohne Rückweg ist es eine reine Meldung. */
  onUndo?: () => void;
  error?: boolean;
  onPauseChange?: (paused: boolean) => void;
}

/** Gemeinsamer Stapel am Ende von body, damit sich mehrere Hinweise nie überdecken. */
function toastStack() {
  const existing = document.getElementById('fh-undo-toasts');
  if (existing) return existing;
  const stack = document.createElement('div');
  stack.id = 'fh-undo-toasts';
  document.body.appendChild(stack);
  return stack;
}

export function UndoToast({ message, seconds, onUndo, error = false, onPauseChange }: UndoToastProps) {
  const duration = useRef(0);
  if (!message) return null;
  const countdown = !error && seconds !== undefined;
  duration.current = Math.max(duration.current, seconds ?? 0, 1);
  return (
    <Portal container={toastStack}>
      <Stack
        className={`fh-undo-toast${error ? ' is-error' : ''}`}
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        gap={1.5}
        role={error ? 'alert' : 'status'}
        onMouseEnter={() => onPauseChange?.(true)}
        onMouseLeave={() => onPauseChange?.(false)}
        onFocus={() => onPauseChange?.(true)}
        onBlur={() => onPauseChange?.(false)}
      >
        {countdown && (
          <span
            className="fh-undo-toast-ring"
            style={{ '--fh-undo-progress': `${((seconds ?? 0) / duration.current) * 360}deg` } as CSSProperties}
            aria-hidden="true"
          >
            <span>{seconds}</span>
          </span>
        )}
        <Typography>{message}</Typography>
        {!error && onUndo && <Button size="small" startIcon={<UndoRounded />} onClick={onUndo}>Rückgängig</Button>}
      </Stack>
    </Portal>
  );
}
