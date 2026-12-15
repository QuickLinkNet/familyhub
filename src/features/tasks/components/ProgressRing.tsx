import { CheckRounded } from '@mui/icons-material';
import { Box } from '@mui/material';

interface ProgressRingProps { completed: number; total: number; color?: string; size?: number; }

export function ProgressRing({ completed, total, color, size = 44 }: ProgressRingProps) {
  const done = total > 0 && completed >= total;
  const percent = total ? Math.min(100, Math.round((completed / total) * 100)) : 0;
  const style = { '--ring-progress': `${percent}%`, '--ring-color': color ?? 'var(--fh-primary)', width: size, height: size } as Record<string, string | number>;
  return <Box className="fh-progress-ring" role="img" aria-label={`${completed} von ${total} Schritten`} sx={style}>{done ? <CheckRounded /> : <span>{completed}/{total}</span>}</Box>;
}
