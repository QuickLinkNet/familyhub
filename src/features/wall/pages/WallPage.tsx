import { Box } from '@mui/material';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AppearanceScope } from '../../../app/providers/AppearanceProvider';
import { AtelierScene } from '../../../components/organisms/AtelierScene';
import { useNow } from '../../../hooks/useNow';
import { useFamilyMembers } from '../../family/hooks/useFamilyMembers';
import { defaultWallCards } from '../../preferences/constants/profilePreferences';
import { useProfilePreferences } from '../../preferences/hooks/useProfilePreferences';
import { isQuietHoursActive } from '../../preferences/utils/quietHours';
import { useReminders } from '../../reminders/hooks/useReminders';
import { useWallReminderSound } from '../../reminders/hooks/useWallReminderSound';
import { IdleWallReturnButton } from '../components/IdleWallReturnButton';
import { WallDuties } from '../components/WallDuties';
import { WallHeader } from '../components/WallHeader';
import { WallNightMode } from '../components/WallNightMode';
import { WallRail } from '../components/WallRail';
import { WallRotator } from '../components/WallRotator';
import { WallMeal, WallShopping } from '../components/WallSide';
import { WallToday } from '../components/WallToday';
import { useIdleWallModeSettings } from '../hooks/useIdleWallModeSettings';
import { useScreenWakeLock } from '../../../hooks/useScreenWakeLock';
import { useWallPresentation } from '../hooks/useWallPresentation';
import { useWallSlides } from '../hooks/useWallSlides';
import { isDisplayScheduleActive } from '../services/displaySchedule';

const nightOverrideMs = 30 * 60_000;

export function WallPage() {
  const now = useNow();
  const [searchParams] = useSearchParams();
  const enteredFromDeviceSetup = ['idle', 'setup'].includes(searchParams.get('source') ?? '');
  const { settings } = useIdleWallModeSettings();
  const [nightOverrideUntil, setNightOverrideUntil] = useState(0);
  const [manualNight, setManualNight] = useState(false);
  const nightPreview = import.meta.env.DEV && searchParams.get('preview') === 'night';
  const outsideSchedule = (settings.scheduleEnabled && !isDisplayScheduleActive(now, settings)) || nightPreview;
  const overrideActive = outsideSchedule && nightOverrideUntil > now.getTime();
  const nightMode = manualNight || (outsideSchedule && !overrideActive);
  const wakeLock = useScreenWakeLock(settings.keepScreenAwake && !nightMode);
  // Beginnt der Nachtplan, übernimmt er und endet morgens von selbst.
  useEffect(() => { if (outsideSchedule) setManualNight(false); }, [outsideSchedule]);

  const family = useFamilyMembers();
  const presentation = useWallPresentation();
  const board = useReminders({ wall: true }).data;
  // Das Heimkino gehört nicht an die Wand, dort lesen auch die Kinder mit.
  const reminders = board && { ...board, items: board.items.filter(item => item.type !== 'CINEMA') };
  const preferences = useProfilePreferences();
  const members = (family.data ?? []).filter(member => member.isActive);
  const cards = preferences.data?.wallCards ?? defaultWallCards;
  const quietHours = preferences.data ? isQuietHoursActive(preferences.data, now) : false;
  useWallReminderSound(board, !quietHours);
  const slides = useWallSlides({ now, cards, members, presentation: presentation.data, reminders: quietHours ? undefined : reminders });

  const showDay = () => { setManualNight(false); setNightOverrideUntil(Date.now() + nightOverrideMs); };
  const showNight = () => (overrideActive ? setNightOverrideUntil(0) : setManualNight(true));

  if (nightMode) {
    return (
      <AppearanceScope presentation="wall" scheme="night">
        <WallNightMode now={now} activeFrom={outsideSchedule ? settings.activeFrom : undefined} showReturn={enteredFromDeviceSetup} onShowDay={showDay} />
      </AppearanceScope>
    );
  }

  const hasSide = cards.includes('MEALS') || cards.includes('SHOPPING') || slides.length > 0;
  const columns = [cards.includes('EVENTS') && 'minmax(0, 1.04fr)', cards.includes('TASKS') && 'minmax(0, 2.24fr)', hasSide && 'minmax(0, .96fr)'].filter(Boolean).join(' ');
  return (
    <AppearanceScope presentation="wall" scheme={overrideActive ? 'night' : undefined}>
      <Box className="fh-wall">
        <AtelierScene />
        <WallRail />
        <WallHeader now={now} members={members} presentation={presentation.data} wakeLock={wakeLock} onNight={showNight} />
        <Box className="fh-wall-board" component="main" style={{ gridTemplateColumns: columns }}>
          {cards.includes('EVENTS') && <WallToday now={now} />}
          {cards.includes('TASKS') && <WallDuties members={members} />}
          {hasSide && <Box className="fh-wall-side">
            {cards.includes('MEALS') && <WallMeal now={now} />}
            {cards.includes('SHOPPING') && <WallShopping />}
            <WallRotator slides={slides} />
          </Box>}
        </Box>
        {enteredFromDeviceSetup && <IdleWallReturnButton />}
      </Box>
    </AppearanceScope>
  );
}
