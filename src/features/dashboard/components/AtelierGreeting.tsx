import { AddRounded } from '@mui/icons-material';
import { Box, Button, Stack, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { ReminderCenter } from '../../reminders/components/ReminderCenter';
import { FamilyHubBrand } from '../../../components/atoms/FamilyHubBrand';

interface AtelierGreetingProps {
  greeting: string;
  dateLabel: string;
  name?: string | null;
  description: string;
}

export function AtelierGreeting({ greeting, dateLabel, name, description }: AtelierGreetingProps) {
  const firstName = name?.trim().split(/\s+/)[0] || 'zusammen';
  return (
    <Stack className="fh-atelier-greeting" direction={{ xs: 'column', md: 'row' }} gap={2} justifyContent="space-between" alignItems={{ md: 'flex-end' }}>
      <Box>
        <Stack className="fh-atelier-greeting-mobile-header" direction="row" alignItems="center" justifyContent="space-between">
          <FamilyHubBrand compact />
          <ReminderCenter />
        </Stack>
        <Typography className="fh-atelier-eyebrow" variant="overline">{dateLabel}</Typography>
        <Typography component="h1" variant="h2">
          {greeting}, <Box component="span" className="fh-atelier-hand">{firstName}.</Box>
        </Typography>
        <Typography className="fh-atelier-greeting-description" color="text.secondary">{description}</Typography>
      </Box>
      <Box className="fh-atelier-greeting-doodles" aria-hidden="true">
        <svg className="fh-atelier-greeting-sprig" viewBox="0 0 130 40"><path d="M4 34C40 28 80 18 126 6" /><path d="M30 29c-2-8 3-14 11-15-1 8-5 13-11 15zM52 24c-2-9 4-15 12-16-1 9-6 14-12 16zM76 18c-1-9 5-14 13-14-2 8-7 13-13 14z" /></svg>
        <svg className="fh-atelier-greeting-sun" viewBox="0 0 64 64"><circle cx="32" cy="32" r="12" /><path d="M32 10V4M32 60v-6M54 32h6M4 32h6M47 17l4-4M13 51l4-4M47 47l4 4M13 13l4 4" /></svg>
      </Box>
      <Stack className="fh-atelier-greeting-actions" direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
        <ReminderCenter />
        <Button component={Link} to="/wall" variant="outlined">Wandmodus</Button>
        <Button component={Link} to="/calendar?create=1" variant="contained" startIcon={<AddRounded />}>Neuer Eintrag</Button>
      </Stack>
    </Stack>
  );
}
