import { AddRounded, BackpackRounded, CalendarMonthRounded } from '@mui/icons-material';
import { Button, Stack, Typography } from '@mui/material';

interface Props {
  memberName: string;
  weekNumber: number;
  openCount: number;
  onAddHomework: () => void;
  onAddTest: () => void;
}

export function SchoolHeader({ memberName, weekNumber, openCount, onAddHomework, onAddTest }: Props) {
  return <header className="fh-school-header">
    <Stack className="fh-school-header-copy" gap={0.75}>
      <Typography className="fh-school-eyebrow"><BackpackRounded /> Schule · KW {weekNumber} · {memberName} · {openCount} offen</Typography>
      <Typography component="h1" className="fh-school-title">Was ist <span className="fh-school-caveat">morgen</span> dran?</Typography>
    </Stack>
    <Stack className="fh-school-header-actions" direction="row" gap={1}>
      <Button variant="outlined" startIcon={<CalendarMonthRounded />} onClick={onAddTest}>Test</Button>
      <Button variant="contained" startIcon={<AddRounded />} onClick={onAddHomework}>Hausaufgabe</Button>
    </Stack>
  </header>;
}
