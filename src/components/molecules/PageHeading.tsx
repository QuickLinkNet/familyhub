import { useContext, type ReactNode } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { BackLink } from '../atoms/BackLink';
import { HeadActionsSlot, type HeadActionsProps } from './headActionsSlot';

interface PageHeadingProps extends HeadActionsProps {
  /** Zurück zur übergeordneten Seite, über dem Titel. */
  back?: { to: string; label: string; state?: unknown };
  eyebrow: ReactNode;
  /** Kürzere Fassung für das Handy. */
  eyebrowMobile?: ReactNode;
  title: string;
  /** Handschriftlicher Teil des Titels. */
  accent?: string;
  /** Rest des Titels nach der Handschrift, etwa „Was ist *morgen* dran?“. */
  titleEnd?: string;
  titleMobile?: string;
  accentMobile?: string;
  /** Am Handy höchstens ein runder Knopf, sonst wird es neben Glocke und Menü zu eng. */
  actions?: ReactNode;
  /** Breite Werkzeuge: neben dem Titel, wenn Platz ist, sonst in einer eigenen Zeile darunter. */
  toolbar?: ReactNode;
}

/** Der eine Kopf für jede Seite: kleine Zeile, großer Titel mit Handschrift, rechts Aktionen, Glocke und Menü. */
export function PageHeading({ back, eyebrow, eyebrowMobile, title, accent, titleEnd, titleMobile, accentMobile, actions, toolbar, menuActions }: PageHeadingProps) {
  const HeadActions = useContext(HeadActionsSlot);
  const hasMobileTitle = titleMobile !== undefined || accentMobile !== undefined;
  return (
    <Stack component="header" className={`fh-page-heading${toolbar ? ' has-toolbar' : ''}`} direction="row" justifyContent="space-between" alignItems="flex-end" gap={2}>
      <Box className="fh-page-titles" minWidth={0}>
        {back && <BackLink to={back.to} state={back.state}>{back.label}</BackLink>}
        <Typography className="fh-page-eyebrow">
          {eyebrowMobile === undefined ? eyebrow : <><span className="fh-only-wide">{eyebrow}</span><span className="fh-only-mobile">{eyebrowMobile}</span></>}
        </Typography>
        <Typography component="h1" className="fh-page-title">
          <span className={hasMobileTitle ? 'fh-only-wide' : undefined}>{title}{accent && <> <em>{accent}</em></>}{titleEnd && <span className="fh-page-title-end"> {titleEnd}</span>}</span>
          {hasMobileTitle && <span className="fh-only-mobile">{titleMobile ?? title} <em>{accentMobile ?? accent}</em></span>}
        </Typography>
      </Box>
      {toolbar && <div className="fh-page-toolbar">{toolbar}</div>}
      {(actions || HeadActions) && <div className="fh-page-actions">{actions}{HeadActions && <HeadActions menuActions={menuActions} />}</div>}
    </Stack>
  );
}
