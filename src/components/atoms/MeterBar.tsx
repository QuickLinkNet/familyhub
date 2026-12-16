import { Box } from '@mui/material';

/** Fortschrittsbalken, Farbe optional je Person. */
export function MeterBar({ value, max, label, color }: { value: number; max: number; label: string; color?: string }) {
  const percent = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <Box className="fh-meter" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.min(value, max)}>
      <span style={{ width: `${percent}%`, background: color }} />
    </Box>
  );
}
