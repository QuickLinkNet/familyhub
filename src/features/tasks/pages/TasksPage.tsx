import { useEffect, useMemo, useState } from 'react';
import { Alert, Box, Button, Skeleton, Stack, useMediaQuery, useTheme } from '@mui/material';
import { useSearchParams } from 'react-router-dom';
import { ApiError } from '../../../services/apiClient';
import { useAppearance } from '../../../app/providers/AppearanceProvider';
import { useAuthSession } from '../../auth/hooks/useAuth';
import { useFamilyMembers } from '../../family/hooks/useFamilyMembers';
import { useRewards } from '../../rewards/hooks/useRewards';
import { RoutineManagerDialog } from '../../routines/components/RoutineManagerDialog';
import { RoutineDialog } from '../../routines/components/RoutineDialog';
import { RoutineRunCard } from '../../routines/components/RoutineRunCard';
import { useRoutines } from '../../routines/hooks/useRoutines';
import type { RoutineTemplate } from '../../routines/types/routine';
import { useTasks } from '../hooks/useTasks';
import type { RoutinePeriod, Task } from '../types/task';
import { currentPeriod, sortTasks, taskIsDueToday, taskIsOpen, taskIsUpcoming } from '../utils/taskPresentation';
import { AssigneeFilter } from '../components/AssigneeFilter';
import { DoneTodayToggle } from '../components/DoneTodayToggle';
import { PeriodTabs } from '../components/PeriodTabs';
import { StarsPanel } from '../components/StarsPanel';
import { TaskDetailSheet } from '../components/TaskDetailSheet';
import { TaskDialog } from '../components/TaskDialog';
import { TaskSection } from '../components/TaskSection';
import { TasksEmptyState } from '../components/TasksEmptyState';
import { TasksHeader } from '../components/TasksHeader';
import { UpcomingList } from '../components/UpcomingList';
import { VerifyPanel } from '../components/VerifyPanel';
import { localDate, wasCompletedOn } from '../utils/taskDates';

export function TasksPage() {
  const { presetId } = useAppearance(); const atelier = presetId === 'atelier'; const theme = useTheme(); const mobile = useMediaQuery(theme.breakpoints.down('sm'));
  const tasks = useTasks(); const routines = useRoutines(); const session = useAuthSession(); const members = useFamilyMembers(); const rewards = useRewards();
  const [params, setParams] = useSearchParams(); const user = session.data?.user ?? null; const canManage = user?.role === 'ADMIN' || user?.role === 'PARENT';
  const selectedPerson = params.get('person') ?? ''; const periodParam = params.get('zeit') as RoutinePeriod | null; const period = periodParam && ['MORNING', 'AFTERNOON', 'EVENING'].includes(periodParam) ? periodParam : currentPeriod();
  const [dialog, setDialog] = useState<'TASK' | 'ROUTINE' | 'MANAGE' | null>(null); const [selectedTask, setSelectedTask] = useState<Task | null>(null); const [selectedRoutine, setSelectedRoutine] = useState<RoutineTemplate | null>(null); const [detailTask, setDetailTask] = useState<Task | null>(null); const [doneOpen, setDoneOpen] = useState(false);
  const date = localDate(); const allTasks = tasks.data ?? []; const allRuns = routines.data?.runs ?? [];
  const filteredTasks = useMemo(() => selectedPerson ? allTasks.filter(task => task.assignedMember?.id === selectedPerson) : allTasks, [allTasks, selectedPerson]);
  const filteredRuns = useMemo(() => selectedPerson ? allRuns.filter(run => run.assignedMember.id === selectedPerson) : allRuns, [allRuns, selectedPerson]);
  const due = filteredTasks.filter(task => task.status === 'OPEN' && taskIsDueToday(task, date)); const upcoming = filteredTasks.filter(task => taskIsOpen(task) && taskIsUpcoming(task, date)); const completed = filteredTasks.filter(task => task.status === 'COMPLETED' && wasCompletedOn(task, date));
  const periodRuns = filteredRuns.filter(run => run.routinePeriod === period); const periodTasks = due.filter(task => task.routinePeriod === period); const plainTasks = due.filter(task => !task.routinePeriod); const waiting = filteredTasks.filter(task => task.status === 'PENDING_VERIFICATION' && taskIsDueToday(task, date));
  const counts = useMemo(() => ({ MORNING: periodCount(filteredRuns, filteredTasks, 'MORNING', date), AFTERNOON: periodCount(filteredRuns, filteredTasks, 'AFTERNOON', date), EVENING: periodCount(filteredRuns, filteredTasks, 'EVENING', date) }), [date, filteredRuns, filteredTasks]);
  const childStars = rewards.data?.balances.find(balance => balance.member.id === user?.id)?.points;
  const hasBoard = periodRuns.length > 0 || periodTasks.length > 0 || plainTasks.length > 0 || upcoming.length > 0 || waiting.length > 0;
  const setQuery = (key: string, value: string) => { const next = new URLSearchParams(params); value ? next.set(key, value) : next.delete(key); setParams(next, { replace: true }); };
  const openTask = (task: Task) => { if (mobile || !canManage) setDetailTask(task); else { setSelectedTask(task); setDialog('TASK'); } };
  const editTask = (task: Task) => { setSelectedTask(task); setDialog('TASK'); };
  const openRoutine = () => { setSelectedRoutine(null); setDialog('ROUTINE'); };
  const createRequested = params.get('create') === '1';
  useEffect(() => {
    if (!createRequested || !user) return;
    if (canManage) { setSelectedTask(null); setDialog('TASK'); }
    setParams(current => { const next = new URLSearchParams(current); next.delete('create'); return next; }, { replace: true });
  }, [canManage, createRequested, setParams, user]);
  if (tasks.isLoading || routines.isLoading) return <TasksLoading />;
  if (tasks.isError || routines.isError) return <Alert severity="error" action={<Button onClick={() => { void tasks.refetch(); void routines.refetch(); }}>Nochmal</Button>}>{tasks.error instanceof ApiError ? tasks.error.message : routines.error instanceof ApiError ? routines.error.message : 'Die Aufgaben konnten nicht geladen werden.'}</Alert>;

  return <Box className={atelier ? 'fh-tasks-page' : undefined}>
    <TasksHeader openCount={allTasks.filter(task => task.status === 'OPEN' && !task.routinePeriod && taskIsDueToday(task, date)).length} canManage={canManage} childStars={childStars} onTask={() => { setSelectedTask(null); setDialog('TASK'); }} onRoutine={openRoutine} onManage={() => setDialog('MANAGE')} />
    <AssigneeFilter members={members.data ?? []} tasks={allTasks} value={selectedPerson} currentUserId={user?.id} onChange={value => setQuery('person', value)} />
    <Box className="fh-tasks-layout"><Box className="fh-tasks-board"><PeriodTabs value={period} counts={counts} onChange={value => setQuery('zeit', value)} />
      {!hasBoard && <TasksEmptyState canManage={canManage} allDone={allTasks.length > 0} onTask={() => { setSelectedTask(null); setDialog('TASK'); }} onRoutine={openRoutine} />}
      {hasBoard && <><Stack className="fh-routine-grid" spacing={1.5}>{periodRuns.map((run, index) => <RoutineRunCard key={run.id} run={run} userId={user?.id ?? null} userRole={user?.role ?? null} defaultExpanded={index === 0} />)}</Stack><TaskSection title="Aufgaben heute" description="Überfällig und Wichtig zuerst" tasks={sortTasks([...periodTasks, ...plainTasks], date)} userId={user?.id ?? null} userRole={user?.role ?? null} canManage={canManage} onOpen={openTask} onEdit={editTask} /><DoneTodayToggle tasks={completed} open={doneOpen} onToggle={() => setDoneOpen(value => !value)} userId={user?.id ?? null} userRole={user?.role ?? null} canManage={canManage} onOpen={openTask} onEdit={editTask} /></>}
    </Box><Stack className="fh-tasks-aside" spacing={2}><StarsPanel userId={user?.id ?? null} /><VerifyPanel tasks={canManage ? waiting : []} /><UpcomingList tasks={upcoming} /></Stack></Box>
    {canManage && <TaskDialog open={dialog === 'TASK'} task={selectedTask} onClose={() => { setDialog(null); setSelectedTask(null); }} />}
    {canManage && <RoutineDialog open={dialog === 'ROUTINE'} template={selectedRoutine} onClose={() => { setDialog(null); setSelectedRoutine(null); }} />}
    {canManage && <RoutineManagerDialog open={dialog === 'MANAGE'} templates={routines.data?.templates ?? []} onEdit={template => { setSelectedRoutine(template); setDialog('ROUTINE'); }} onClose={() => setDialog(null)} />}
    <TaskDetailSheet task={detailTask} canManage={canManage} userId={user?.id ?? null} userRole={user?.role ?? null} onClose={() => setDetailTask(null)} onEdit={task => { setDetailTask(null); editTask(task); }} />
  </Box>;
}

function periodCount(runs: { routinePeriod: RoutinePeriod; progress: { completed: number; total: number } }[], tasks: Task[], period: RoutinePeriod, date: string) {
  const runItems = runs.filter(run => run.routinePeriod === period); const routineTasks = tasks.filter(task => task.routinePeriod === period && task.status === 'OPEN' && taskIsDueToday(task, date));
  const finishedRuns = runItems.filter(run => run.progress.total > 0 && run.progress.completed >= run.progress.total).length;
  return { completed: finishedRuns, total: runItems.length + routineTasks.length };
}

function TasksLoading() { return <Stack className="fh-tasks-loading" spacing={2}><Skeleton variant="text" width="42%" height={72} /><Skeleton variant="rounded" height={52} /><Stack direction={{ xs: 'column', md: 'row' }} spacing={2}><Skeleton variant="rounded" height={320} sx={{ flex: 1 }} /><Skeleton variant="rounded" height={320} sx={{ flex: 1 }} /></Stack></Stack>; }
