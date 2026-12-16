import { CakeOutlined } from '@mui/icons-material';
import { Button, Typography } from '@mui/material';
import { useState } from 'react';
import { PanelCard } from '../../../components/molecules/PanelCard';
import { PersonRow } from '../../../components/molecules/PersonRow';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { birthdayDate, birthdayDistance, type Birthday } from '../utils/birthdays';

function BirthdayRows({ birthdays }: { birthdays: Birthday[] }) {
  return (
    <div className="fh-person-rows fh-birthday-rows" role="list">
      {birthdays.map(({ member, date, days, turns }) => (
        <PersonRow key={member.id} person={member} title={`${member.name} wird ${turns}`} note={birthdayDate(date)} end={birthdayDistance(days)} />
      ))}
    </div>
  );
}

/** Nächste Geburtstage, am Handy zuerst nur `limit`. */
export function BirthdayList({ birthdays, limit }: { birthdays: Birthday[]; limit: number }) {
  const [open, setOpen] = useState(false);
  const more = birthdays.length > limit;
  return (
    <PanelCard title="Nächste Geburtstage" icon={<CakeOutlined />} action={more && <Button size="small" onClick={() => setOpen(true)}>Alle {birthdays.length}</Button>}>
      {birthdays.length === 0 && <Typography className="fh-widget-empty">Noch keine Geburtstage eingetragen.</Typography>}
      <BirthdayRows birthdays={birthdays.slice(0, limit)} />
      {open && <ResponsiveDialog open eyebrow="Familie" title="Alle Geburtstage" onClose={() => setOpen(false)}><BirthdayRows birthdays={birthdays} /></ResponsiveDialog>}
    </PanelCard>
  );
}
