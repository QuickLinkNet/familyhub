import { Box, Button, Stack, Typography } from '@mui/material';
import { Link } from 'react-router-dom';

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
        <Typography className="fh-atelier-eyebrow" variant="overline">{dateLabel}</Typography>
        <Typography component="h1" variant="h2">
          {greeting}, <Box component="span" className="fh-atelier-hand">{firstName}.</Box>
        </Typography>
        <Typography color="text.secondary">{description}</Typography>
      </Box>
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
        <Button component={Link} to="/calendar" variant="outlined">Kalender öffnen</Button>
        <Button component={Link} to="/wall" variant="contained">Wandmodus</Button>
      </Stack>
    </Stack>
  );
}
