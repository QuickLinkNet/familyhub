import { Box, Stack, Typography } from '@mui/material';

const logoUrl = `${import.meta.env.BASE_URL}atelier/logo-mark.svg`;

interface FamilyHubBrandProps {
  compact?: boolean;
  markSize?: number;
  tagline?: string;
}

export function FamilyHubBrand({ compact = false, markSize, tagline = 'Euer Zuhause, gemeinsam.' }: FamilyHubBrandProps) {
  const resolvedSize = markSize ?? (compact ? 38 : 46);
  return (
    <Stack direction="row" spacing={1.25} alignItems="center">
      <Box component="img" src={logoUrl} alt="FamilyHub" sx={{ width: resolvedSize, height: resolvedSize }} />
      {!compact && <Box>
        <Typography className="fh-brand-wordmark" sx={{ fontFamily: 'var(--fh-display-family, Georgia, serif)', fontSize: 24, lineHeight: 1, color: 'text.primary' }}>
          Family<span className="fh-brand-wordmark-accent" style={{ color: 'var(--fh-action-primary)' }}>Hub</span>
        </Typography>
        <Typography variant="caption" color="text.secondary">{tagline}</Typography>
      </Box>}
    </Stack>
  );
}
