import { Skeleton, Stack } from '@mui/material';

export function ShoppingLoading() {
  return (
    <Stack className="fh-shopping-loading" gap={2}>
      <Skeleton variant="text" width="40%" height={56} />
      <Skeleton variant="rounded" height={64} />
      <Stack direction="row" gap={2}><Skeleton variant="rounded" height={180} sx={{ flex: 1 }} /><Skeleton variant="rounded" height={180} sx={{ flex: 1 }} /></Stack>
    </Stack>
  );
}
