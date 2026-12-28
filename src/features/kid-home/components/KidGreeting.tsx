import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { PageHeading } from '../../../components/molecules/PageHeading';
import { formatDay } from '../../../utils/dates';
import type { AuthUser } from '../../auth/types/auth';
import { ReminderCenter } from '../../reminders/components/ReminderCenter';
import { WeatherChip } from '../../wall/components/WeatherChip';
import { useWallPresentation } from '../../wall/hooks/useWallPresentation';
import { kidGreeting } from '../utils/kidDay';
import { KidSwitchButton } from './KidSwitchButton';

interface KidGreetingProps {
  now: Date;
  user: AuthUser;
  evening: boolean;
  holiday: string | null;
}

/** „Guten Morgen, Paul!“ mit Datum, Wetter und Ferien-Pille. Auf dem Handy steht der Avatar rechts. */
export function KidGreeting({ now, user, evening, holiday }: KidGreetingProps) {
  const presentation = useWallPresentation();
  const name = user.name.trim().split(/\s+/)[0];
  const date = formatDay(now, { weekday: 'long', day: 'numeric', month: 'long' });
  return (
    <div className="fh-kid-greeting">
      <PageHeading
        eyebrow={<>{date}{evening && <span aria-hidden="true"> · 🌙</span>}</>}
        title={kidGreeting(now)}
        accent={`${name}!`}
        actions={<>
          {holiday && <span className="fh-kid-holiday fh-kid-wide"><span aria-hidden="true">🎉</span>{holiday}</span>}
          <WeatherChip presentation={presentation.data} />
          <ReminderCenter />
          <KidSwitchButton className="fh-kid-avatar-button" name={name} label={`Nicht ${name}? Profil wechseln`}>
            <MemberAvatar name={user.name} color={user.color} />
          </KidSwitchButton>
        </>}
      />
      {holiday && !evening && <span className="fh-kid-holiday fh-kid-narrow"><span aria-hidden="true">🎉</span>{holiday}</span>}
    </div>
  );
}
