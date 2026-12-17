import type { ReactNode } from 'react';
import { Box, Stack, Typography } from '@mui/material';

interface PageHeadingProps {
  eyebrow: ReactNode;
  /** Kürzere Fassung für das Handy. */
  eyebrowMobile?: ReactNode;
  title: string;
  /** Handschriftlicher Teil des Titels. */
  accent?: string;
  titleMobile?: string;
  accentMobile?: string;
  actions?: ReactNode;
}

/** Kopf jeder Atelier-Seite: kleine Zeile, großer Titel mit Handschrift, rechts die Aktionen. */
export function PageHeading({ eyebrow, eyebrowMobile, title, accent, titleMobile, accentMobile, actions }: PageHeadingProps) {
  const hasMobileTitle = titleMobile !== undefined || accentMobile !== undefined;
  return (
    <Stack component="header" className="fh-page-heading" direction="row" justifyContent="space-between" alignItems="flex-end" gap={2}>
      <Box minWidth={0}>
        <Typography className="fh-page-eyebrow">
          {eyebrowMobile === undefined ? eyebrow : <><span className="fh-only-wide">{eyebrow}</span><span className="fh-only-mobile">{eyebrowMobile}</span></>}
        </Typography>
        <Typography component="h1" className="fh-page-title">
          <span className={hasMobileTitle ? 'fh-only-wide' : undefined}>{title}{accent && <> <em>{accent}</em></>}</span>
          {hasMobileTitle && <span className="fh-only-mobile">{titleMobile ?? title} <em>{accentMobile ?? accent}</em></span>}
        </Typography>
      </Box>
      {actions && <Stack className="fh-page-actions" direction="row" gap={1} alignItems="center">{actions}</Stack>}
    </Stack>
  );
}
