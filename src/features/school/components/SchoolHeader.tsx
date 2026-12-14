import { AddRounded, BackpackRounded, CalendarMonthRounded } from '@mui/icons-material';
import { Button, Stack, Typography } from '@mui/material';

export function SchoolHeader({ onAddHomework, onAddTest }: { onAddHomework: () => void; onAddTest: () => void }) {
  return <header className="fh-school-header"><Stack className="fh-school-header-copy" gap={0.75}><Typography className="fh-school-eyebrow"><BackpackRounded /> Familienbereich</Typography><Typography component="h1" className="fh-school-title">Was ist morgen dran?</Typography><Typography className="fh-school-subtitle">Stundenplan, Hausaufgaben und Tests – alles für den nächsten Schultag.</Typography></Stack><Stack className="fh-school-header-actions" direction="row" gap={1}><Button variant="outlined" startIcon={<CalendarMonthRounded />} onClick={onAddTest}>Test</Button><Button variant="contained" startIcon={<AddRounded />} onClick={onAddHomework}>Hausaufgabe</Button></Stack></header>;
}
