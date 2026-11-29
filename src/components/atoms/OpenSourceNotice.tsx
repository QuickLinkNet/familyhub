import { Link, Stack, Typography } from '@mui/material';

const sourceUrl = 'https://github.com/QuickLinkNet/familyhub';
const licenseUrl = `${sourceUrl}/blob/master/LICENSE`;

export function OpenSourceNotice() {
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="center" alignItems="center" spacing={{ xs: 0.5, sm: 1 }} textAlign="center">
      <Typography variant="caption" color="text.secondary">FamilyHub ist freie Software ohne Gewährleistung.</Typography>
      <Stack direction="row" spacing={1}>
        <Link variant="caption" href={sourceUrl} target="_blank" rel="noreferrer">Quellcode</Link>
        <Link variant="caption" href={licenseUrl} target="_blank" rel="noreferrer">AGPL-3.0-Lizenz</Link>
      </Stack>
    </Stack>
  );
}
