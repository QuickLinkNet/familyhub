import { Box, Typography } from '@mui/material';
import { FamilyHubBrand } from '../../../components/atoms/FamilyHubBrand';

export function LoginHeader({ dateLabel, evening }: { dateLabel: string; evening: boolean }) {
  return <Box className="fh-login-header">
    <Box className="fh-login-brand"><FamilyHubBrand markSize={52} /></Box>
    <Box className="fh-login-doodles" aria-hidden="true">
      <svg className="fh-login-sprig" viewBox="0 0 130 40"><path d="M4 34C40 28 80 18 126 6" /><path d="M30 29c-2-8 3-14 11-15-1 8-5 13-11 15zM52 24c-2-9 4-15 12-16-1 9-6 14-12 16zM76 18c-1-9 5-14 13-14-2 8-7 13-13 14z" /></svg>
      {evening ? <svg className="fh-login-moon" viewBox="0 0 64 64"><path d="M44 46A20 20 0 1 1 30 10a16 16 0 0 0 14 36z" fill="var(--fh-login-butter)" /><circle cx="54" cy="14" r="1.6" fill="var(--fh-login-butter)" /></svg> : <svg className="fh-login-sun" viewBox="0 0 64 64"><circle cx="32" cy="32" r="12" /><path d="M32 10V4M32 60v-6M54 32h6M4 32h6M47 17l4-4M13 51l4-4M47 47l4 4M13 13l4 4" /></svg>}
    </Box>
    <Box className="fh-login-heading">
      <Typography className="fh-login-eyebrow" variant="overline">{dateLabel}</Typography>
      <Typography component="h1" className="fh-login-title">Willkommen <Box component="span">zuhause!</Box></Typography>
      <Typography className="fh-login-subtitle fh-login-subtitle-day">Wer ist heute dabei?</Typography>
      <Typography className="fh-login-subtitle fh-login-subtitle-evening">Schön, dass ihr da seid. Wer ist dabei?</Typography>
      <Typography className="fh-login-subtitle fh-login-subtitle-mobile">Wer bist du?</Typography>
    </Box>
  </Box>;
}
