import { DeferredToast } from '../../../components/molecules/DeferredToast';
import { useNow } from '../../../hooks/useNow';
import { addDays, localDate } from '../../../utils/dates';
import { KidCallCard } from '../../calls/components/KidCallCard';
import { useFamilyMembers } from '../../family/hooks/useFamilyMembers';
import { PollInvite } from '../../meal-poll/components/PollInvite';
import { useMealPlanner } from '../../meals/hooks/useMeals';
import { KidMusicCard } from '../../music/components/KidMusicCard';
import { FamilyGoalCard } from '../components/FamilyGoalCard';
import { KidDayTimeline } from '../components/KidDayTimeline';
import { KidGreeting } from '../components/KidGreeting';
import { KidMealCard } from '../components/KidMealCard';
import { KidSchoolCard } from '../components/KidSchoolCard';
import { KidStarJar } from '../components/KidStarJar';
import { KidTaskList } from '../components/KidTaskList';
import { KidTomorrowCard } from '../components/KidTomorrowCard';
import { useKidCalendar } from '../hooks/useKidCalendar';
import { useKidDay } from '../hooks/useKidDay';
import { useKidSchool } from '../hooks/useKidSchool';
import { isEvening, tomorrowTitle } from '../utils/kidDay';

/** „Mein Tag“: die Startseite für Profile mit der Rolle CHILD (Spec 22). */
export function KidHomePage() {
  const now = useNow();
  const evening = isEvening(now);
  const day = useKidDay(now);
  const user = day.user;
  const calendar = useKidCalendar(user?.id, now, evening);
  const school = useKidSchool(user?.id, now);
  const meals = useMealPlanner(localDate(now), localDate(addDays(now, 1)));
  const family = useFamilyMembers();
  if (!user) return null;
  const name = user.name.trim().split(/\s+/)[0];
  const colorOf = (id: string) => family.data?.find(member => member.id === id)?.color ?? null;
  const tomorrow = tomorrowTitle({ now, lessonDays: school.lessonDays, holiday: calendar.holidayTomorrow });

  return (
    <div className={`fh-kid-home${evening ? ' is-evening' : ''}`}>
      <KidGreeting now={now} user={user} evening={evening} holiday={calendar.holiday} />
      <PollInvite />
      <div className="fh-kid-columns">
        <div className="fh-kid-col">
          <KidTaskList day={day} name={name} />
        </div>
        <div className="fh-kid-col">
          <KidCallCard />
          <KidStarJar unsaved={day.unsaved} justEarned={day.justEarned} />
          <KidMusicCard />
          {!evening && <KidSchoolCard school={school} now={now} />}
          <FamilyGoalCard />
        </div>
        <div className="fh-kid-col">
          <KidDayTimeline entries={calendar.timeline} evening={evening} loading={calendar.query.isLoading} tomorrow={tomorrow} colorOf={colorOf} />
          {evening
            ? <KidTomorrowCard now={now} title={tomorrow} events={calendar.tomorrow} planner={meals.data} />
            : <KidMealCard planner={meals.data} now={now} />}
        </div>
      </div>
      <DeferredToast deferred={day.deferred} message={day.toast && <><strong>{day.toast.title}</strong><small>{day.toast.detail}</small></>} />
    </div>
  );
}
