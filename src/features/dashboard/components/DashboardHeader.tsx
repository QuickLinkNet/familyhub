import { AddRounded, TvRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SprigAndSun } from '../../../components/atoms/Doodles';
import { FamilyHubBrand } from '../../../components/atoms/FamilyHubBrand';
import { PageHeading } from '../../../components/molecules/PageHeading';
import { ProfileMenu } from '../../../components/organisms/ProfileMenu';
import { QuickCreateMenu } from '../../../components/organisms/QuickCreateMenu';
import { formatDay } from '../../../utils/dates';
import { ReminderCenter } from '../../reminders/components/ReminderCenter';
import { WeatherChip } from '../../wall/components/WeatherChip';
import { useWallPresentation } from '../../wall/hooks/useWallPresentation';

function greetingFor(hour: number) {
  if (hour < 11) return 'Guten Morgen,';
  if (hour < 18) return 'Guten Tag,';
  return 'Guten Abend,';
}

export function DashboardHeader({ now, name }: { now: Date; name?: string | null }) {
  const presentation = useWallPresentation();
  const [createAnchor, setCreateAnchor] = useState<HTMLElement | null>(null);
  return (
    <div className="fh-dashboard-header">
      <span className="fh-only-mobile"><FamilyHubBrand compact /></span>
      <PageHeading
        eyebrow={formatDay(now, { weekday: 'long', day: 'numeric', month: 'long' })}
        title={greetingFor(now.getHours())}
        titleMobile="Hallo,"
        accent={`${name?.trim().split(/\s+/)[0] || 'ihr alle'}.`}
        actions={<>
          <SprigAndSun />
          <WeatherChip presentation={presentation.data} />
          <ReminderCenter />
          <Button className="fh-only-wide" component={Link} to="/wall" variant="outlined" startIcon={<TvRounded />}>Wandmodus</Button>
          <Button className="fh-only-wide" variant="contained" startIcon={<AddRounded />} aria-haspopup="menu" onClick={event => setCreateAnchor(event.currentTarget)}>Neuer Eintrag</Button>
          <ProfileMenu className="fh-not-desktop" />
        </>}
      />
      <QuickCreateMenu anchor={createAnchor} onClose={() => setCreateAnchor(null)} />
    </div>
  );
}
