import { AddRounded, CalendarMonthRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { PageHeading } from '../../../components/molecules/PageHeading';

interface Props {
  memberName: string;
  weekNumber: number;
  openCount: number;
  onAddHomework: () => void;
  onAddTest: () => void;
}

export function SchoolHeader({ memberName, weekNumber, openCount, onAddHomework, onAddTest }: Props) {
  return (
    <PageHeading
      eyebrow={`Schule · KW ${weekNumber} · ${memberName} · ${openCount} offen`}
      eyebrowMobile={`Schule · ${memberName} · ${openCount} offen`}
      title="Was ist"
      accent="morgen"
      titleEnd="dran?"
      actions={<>
        <Button className="fh-only-wide" variant="outlined" startIcon={<CalendarMonthRounded />} onClick={onAddTest}>Test</Button>
        <Button className="fh-only-wide" variant="contained" startIcon={<AddRounded />} onClick={onAddHomework}>Hausaufgabe</Button>
      </>}
    />
  );
}
