import { CheckRounded } from '@mui/icons-material';
import { Box } from '@mui/material';
import type { CSSProperties } from 'react';

interface ProgressRingProps {
  completed: number;
  total: number;
  color?: string;
  size?: number;
  label?: string;
  /** Zeigt auch am Ziel die Zahl statt eines Hakens. */
  keepNumber?: boolean;
}

export function ProgressRing({ completed, total, color, size = 44, label, keepNumber = false }: ProgressRingProps) {
  const done = total > 0 && completed >= total;
  const percent = total ? Math.min(100, Math.round((completed / total) * 100)) : 0;
  const style = { '--ring-progress': `${percent}%`, '--ring-color': color ?? 'var(--fh-primary)', width: size, height: size } as CSSProperties;
  return (
    <Box className="fh-progress-ring" role="img" aria-label={label ?? `${completed} von ${total} Schritten`} style={style}>
      {done && !keepNumber ? <CheckRounded /> : <span>{completed}/{total}</span>}
    </Box>
  );
}
