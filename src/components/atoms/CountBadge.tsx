import { Box } from '@mui/material';

export function CountBadge({ count }: { count: number }) {
  if (count < 1) return null;
  return <Box component="span" className="fh-count-badge" aria-label={`${count} offen`}>{count > 99 ? '99+' : count}</Box>;
}
