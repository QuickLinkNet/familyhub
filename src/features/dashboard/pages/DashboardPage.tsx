import { Box, Stack } from '@mui/material';
import { Fragment, useState, type ReactNode } from 'react';
import { useAppearance } from '../../../app/providers/AppearanceProvider';
import { PageHeader } from '../../../components/molecules/PageHeader';
import { useAuthSession } from '../../auth/hooks/useAuth';
import { useCalendarEvents } from '../../calendar/hooks/useCalendar';
import { AtelierGreeting } from '../components/AtelierGreeting';
import { AtelierNextEventCard } from '../components/AtelierNextEventCard';
import { AtelierTodayBand } from '../components/AtelierTodayBand';
import { useFamilyMembers } from '../../family/hooks/useFamilyMembers';
import { useTasks } from '../../tasks/hooks/useTasks';
import { isDueBy, localDate, wasCompletedOn } from '../../tasks/utils/taskDates';
import { AdminSetupCard } from '../components/AdminSetupCard';
import { FamilySummaryCard } from '../components/FamilySummaryCard';
import { TasksSummaryCard } from '../components/TasksSummaryCard';
import { TodayCard } from '../components/TodayCard';
import { WallModeCard } from '../components/WallModeCard';
import { RewardsSummaryCard } from '../components/RewardsSummaryCard';
import { useRewards } from '../../rewards/hooks/useRewards';
import { useShoppingLists } from '../../shopping/hooks/useShopping';
import { ShoppingSummaryCard } from '../components/ShoppingSummaryCard';
import { MealsSummaryCard } from '../components/MealsSummaryCard';
import { useMealPlanner } from '../../meals/hooks/useMeals';
import { addDays, weekStart as mealWeekStart } from '../../meals/utils/mealDates';
import { useFamilyNotes } from '../../notes/hooks/useFamilyNotes';
import { NotesSummaryCard } from '../components/NotesSummaryCard';
import { useSchoolBoard } from '../../school/hooks/useSchool';
import { SchoolSummaryCard } from '../components/SchoolSummaryCard';
import { useHouseholdBoard } from '../../household/hooks/useHousehold';
import { HouseholdSummaryCard } from '../components/HouseholdSummaryCard';
import { useFamilyGoals } from '../../goals/hooks/useFamilyGoals';
import { FamilyGoalSummaryCard } from '../components/FamilyGoalSummaryCard';
import { useReminders } from '../../reminders/hooks/useReminders';
import { ReminderOverview } from '../../reminders/components/ReminderOverview';
import { useProfilePreferences } from '../../preferences/hooks/useProfilePreferences';
import { defaultDashboardCards } from '../../preferences/constants/profilePreferences';
import type { DashboardCardId } from '../../preferences/types/profilePreferences';
import { AtelierMemberFilters } from '../components/AtelierMemberFilters';

const now = new Date();
const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
const tomorrowStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
const todayLabel = new Intl.DateTimeFormat('de-DE', { weekday: 'long', day: 'numeric', month: 'long' }).format(now);
const greeting = now.getHours() < 11 ? 'Guten Morgen' : now.getHours() < 18 ? 'Hallo zusammen' : 'Guten Abend';
const currentWeekStart = mealWeekStart(now);

export function DashboardPage() {
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const { presetId } = useAppearance();
  const isAtelier = presetId === 'atelier';
  const events = useCalendarEvents(todayStart.toISOString(), tomorrowStart.toISOString());
  const tasks = useTasks();
  const family = useFamilyMembers();
  const session = useAuthSession();
  const rewards = useRewards();
  const shopping = useShoppingLists();
  const meals = useMealPlanner(localDate(currentWeekStart), localDate(addDays(currentWeekStart, 6)));
  const notes = useFamilyNotes();
  const school = useSchoolBoard(localDate(now), localDate(addDays(now, 14)));
  const household = useHouseholdBoard();
  const goals = useFamilyGoals();
  const reminders = useReminders();
  const preferences = useProfilePreferences();
  const orderedCards = preferences.data?.dashboardCards ?? defaultDashboardCards;
  const visibleCards = new Set(orderedCards);
  const todayEvents = events.data ?? [];
  const filteredTodayEvents = selectedMemberId
    ? todayEvents.filter(event => event.members.some(member => member.id === selectedMemberId))
    : todayEvents;
  const currentDate = localDate(now);
  const openTasks = (tasks.data ?? []).filter(task => task.status !== 'COMPLETED' && isDueBy(task, currentDate));
  const completedTasks = (tasks.data ?? []).filter(task => task.status === 'COMPLETED' && wasCompletedOn(task, currentDate));
  const activeFamily = (family.data ?? []).filter(member => member.isActive);
  const ownPoints = rewards.data?.balances.find(balance => balance.member.id === session.data?.user?.id)?.points ?? 0;
  const shoppingOpen = (shopping.data ?? []).reduce((count, list) => count + list.items.filter(item => !item.isChecked).length, 0);
  const todayMeals = (meals.data?.entries ?? []).filter(entry => entry.date === currentDate);
  const nextEvent = filteredTodayEvents
    .filter(event => !event.allDay && new Date(event.endsAt) > now)
    .slice()
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))[0];
  const cards: Partial<Record<DashboardCardId, ReactNode>> = {
    TODAY: isAtelier ? <AtelierTodayBand events={filteredTodayEvents} members={activeFamily} loading={events.isLoading || family.isLoading} error={events.isError || family.isError} /> : <TodayCard events={todayEvents} loading={events.isLoading} error={events.isError} />,
    TASKS: <TasksSummaryCard openCount={openTasks.length} completedCount={completedTasks.length} totalCount={openTasks.length + completedTasks.length} loading={tasks.isLoading} error={tasks.isError} />,
    FAMILY: <FamilySummaryCard members={activeFamily} loading={family.isLoading} error={family.isError} />,
    REWARDS: <RewardsSummaryCard points={ownPoints} loading={rewards.isLoading} error={rewards.isError} />,
    SHOPPING: <ShoppingSummaryCard openCount={shoppingOpen} listCount={shopping.data?.length ?? 0} loading={shopping.isLoading} error={shopping.isError} />,
    MEALS: <MealsSummaryCard entries={todayMeals} loading={meals.isLoading} error={meals.isError} />,
    NOTES: <NotesSummaryCard notes={notes.data ?? []} loading={notes.isLoading} error={notes.isError} />,
    SCHOOL: <SchoolSummaryCard board={school.data} loading={school.isLoading} error={school.isError} />,
    HOUSEHOLD: <HouseholdSummaryCard board={household.data} loading={household.isLoading} error={household.isError} />,
    GOALS: <FamilyGoalSummaryCard board={goals.data} loading={goals.isLoading} error={goals.isError} />,
    WALL_MODE: <WallModeCard />,
    ADMIN_SETUP: session.data?.user?.role === 'ADMIN' ? <AdminSetupCard /> : null,
  };

  return (
    <Stack className={isAtelier ? 'fh-atelier-dashboard' : undefined} spacing={{ xs: 2.5, md: 3.5 }}>
      {isAtelier ? <AtelierGreeting greeting={greeting} dateLabel={todayLabel} name={session.data?.user?.name} description="Alles Wichtige für eure Familie, ruhig an einem Ort." /> : <PageHeader title={greeting} description={`${todayLabel} · Alles Wichtige für eure Familie.`} />}
      {isAtelier && <AtelierMemberFilters members={activeFamily} selectedId={selectedMemberId} onChange={setSelectedMemberId} />}
      {isAtelier && visibleCards.has('TODAY') && <Box className="fh-atelier-spotlight">
        <Box data-atelier-card="TODAY">{cards.TODAY}</Box>
        <AtelierNextEventCard event={nextEvent} />
      </Box>}
      {visibleCards.has('REMINDERS') && <ReminderOverview board={reminders.data} loading={reminders.isLoading} error={reminders.isError} atelier={isAtelier} />}
      <Box className={isAtelier ? 'fh-atelier-card-grid' : undefined} sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(3, minmax(0, 1fr))' }, gap: { xs: 2, md: 2.5 }, alignItems: 'stretch' }}>
        {orderedCards.filter(id => id !== 'REMINDERS' && !(isAtelier && id === 'TODAY')).map(id => <Box key={id} data-atelier-card={id}><Fragment>{cards[id]}</Fragment></Box>)}
      </Box>
    </Stack>
  );
}
