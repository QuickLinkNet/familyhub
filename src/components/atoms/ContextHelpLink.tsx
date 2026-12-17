import { HelpOutlineRounded } from '@mui/icons-material';
import { IconButton } from '@mui/material';
import { Link } from 'react-router-dom';

/** Fragezeichen neben einem Titel, führt zum passenden Hilfethema. */
export function ContextHelpLink({ topic, about }: { topic: string; about: string }) {
  return <IconButton className="fh-context-help" component={Link} to={`/help#${topic}`} aria-label={`Hilfe zu ${about}`}><HelpOutlineRounded /></IconButton>;
}
