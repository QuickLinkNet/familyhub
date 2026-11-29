import { Link } from '@mui/material';

export function SkipLink() {
  return (
    <Link
      href="#main-content"
      sx={theme => ({
        position: 'fixed',
        top: 0,
        left: theme.spacing(2),
        zIndex: theme.zIndex.tooltip + 1,
        px: 2,
        py: 1.25,
        borderRadius: `0 0 ${theme.familyHub.radius.sm}px ${theme.familyHub.radius.sm}px`,
        bgcolor: 'primary.main',
        color: 'primary.contrastText',
        fontWeight: 700,
        transform: 'translateY(-110%)',
        '&:focus': { transform: 'translateY(0)' }
      })}
    >
      Zum Hauptinhalt springen
    </Link>
  );
}
