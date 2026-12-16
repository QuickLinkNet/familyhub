import { Box, Stack } from '@mui/material';
import { useState, type ReactNode } from 'react';
import { PersonFilter } from '../../../components/molecules/PersonFilter';
import { useNow } from '../../../hooks/useNow';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { useFamilyMembers } from '../../family/hooks/useFamilyMembers';
import { defaultDashboardCards } from '../../preferences/constants/profilePreferences';
import { useProfilePreferences } from '../../preferences/hooks/useProfilePreferences';
import type { DashboardCardId } from '../../preferences/types/profilePreferences';
import { ReminderOverview } from '../../reminders/components/ReminderOverview';
import { useReminders } from '../../reminders/hooks/useReminders';
import { CalendarSetupHint } from '../components/CalendarSetupHint';
import { DashboardHeader } from '../components/DashboardHeader';
import { TodaySection } from '../components/TodaySection';
import { FamilyWidget } from '../components/widgets/FamilyWidget';
import { GoalWidget } from '../components/widgets/GoalWidget';
import { HouseholdWidget } from '../components/widgets/HouseholdWidget';
import { MealWidget } from '../components/widgets/MealWidget';
import { MemoriesWidget } from '../components/widgets/MemoriesWidget';
import { NotesWidget } from '../components/widgets/NotesWidget';
import { RewardsWidget } from '../components/widgets/RewardsWidget';
import { SchoolWidget } from '../components/widgets/SchoolWidget';
import { ShoppingWidget } from '../components/widgets/ShoppingWidget';
import { TasksWidget } from '../components/widgets/TasksWidget';

export function DashboardPage() {
  const now = useNow();
  const { user } = useCurrentUser();
  const [personId, setPersonId] = useState('');
  const family = useFamilyMembers();
  const reminders = useReminders();
  const preferences = useProfilePreferences();
  const members = (family.data ?? []).filter(member => member.isActive);
  const order = preferences.data?.dashboardCards ?? defaultDashboardCards;
  const widgets: Partial<Record<DashboardCardId, ReactNode>> = {
    TASKS: <TasksWidget members={members} personId={personId} />,
    MEALS: <MealWidget now={now} />,
    SHOPPING: <ShoppingWidget />,
    SCHOOL: <SchoolWidget now={now} members={members} personId={personId} />,
    NOTES: <NotesWidget />,
    GOALS: <GoalWidget />,
    REWARDS: <RewardsWidget userId={user?.id} />,
    MEMORIES: <MemoriesWidget now={now} />,
    HOUSEHOLD: <HouseholdWidget now={now} personId={personId} />,
    FAMILY: <FamilyWidget members={members} />,
  };

  return (
    <Stack className="fh-dashboard">
      <DashboardHeader now={now} name={user?.name} />
      <Box className="fh-only-mobile"><PersonFilter label="Übersicht nach Person filtern" people={members} value={personId} onChange={setPersonId} /></Box>
      {order.includes('REMINDERS') && <ReminderOverview board={reminders.data} loading={reminders.isLoading} error={reminders.isError} />}
      {order.includes('ADMIN_SETUP') && user?.role === 'ADMIN' && <CalendarSetupHint />}
      {order.includes('TODAY') && <TodaySection now={now} members={members} personId={personId} />}
      <Box className="fh-widget-grid">
        {order.map(id => widgets[id] && <Box key={id} data-card={id}>{widgets[id]}</Box>)}
      </Box>
    </Stack>
  );
}
