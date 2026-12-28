import { Link, Stack, Typography } from '@mui/material';

const sourceUrl = 'https://github.com/QuickLinkNet/familyhub';
const licenseUrl = `${sourceUrl}/blob/master/LICENSE`;

/** Lizenzhinweis vor dem Anmelden. `short` passt in eine Zeile am unteren Rand. */
export function OpenSourceNotice({ short = false }: { short?: boolean }) {
  return (
    <Stack className="fh-license" direction={short ? 'row' : { xs: 'column', sm: 'row' }} justifyContent="center" alignItems="center" spacing={short ? 1 : { xs: 0.5, sm: 1 }} textAlign="center">
      <Typography variant="caption" color="text.secondary">{short ? 'Freie Software ohne Gewähr' : 'FamilyHub ist freie Software ohne Gewährleistung.'}</Typography>
      <Stack direction="row" spacing={1}>
        <Link variant="caption" href={sourceUrl} target="_blank" rel="noreferrer">Quellcode</Link>
        <Link variant="caption" href={licenseUrl} target="_blank" rel="noreferrer">Lizenz</Link>
      </Stack>
    </Stack>
  );
}
