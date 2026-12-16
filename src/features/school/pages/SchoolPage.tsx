import { Alert, Button, Skeleton, Stack, Typography } from '@mui/material';
import { LockRounded } from '@mui/icons-material';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuthSession } from '../../auth/hooks/useAuth';
import { useFamilyMembers } from '../../family/hooks/useFamilyMembers';
import { schoolWeekdays } from '../constants/schoolOptions';
import { SchoolBagCard } from '../components/SchoolBagCard';
import { SchoolHeader } from '../components/SchoolHeader';
import { SchoolItemDialog } from '../components/SchoolItemDialog';
import { SchoolItemList } from '../components/SchoolItemList';
import { SchoolLessonDialog } from '../components/SchoolLessonDialog';
import { SchoolToolbar } from '../components/SchoolToolbar';
import { TimetableDayCard } from '../components/TimetableDayCard';
import { TimetableGrid } from '../components/TimetableGrid';
import { useDeleteSchoolItem, useDeleteSchoolLesson, useSchoolBoard, useToggleSchoolItem } from '../hooks/useSchool';
import { useDeferredSchoolDelete } from '../hooks/useDeferredSchoolDelete';
import { useDeferredSchoolToggle } from '../hooks/useDeferredSchoolToggle';
import type { SchoolItem, SchoolItemType, SchoolLesson } from '../types/school';
import { addDays, isoWeekNumber, localDate, weekStart } from '../utils/schoolDates';
import { isAdultRole } from '../utils/schoolPresentation';

const weekLabel = (start: Date) => `${new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'short' }).format(start)} – ${new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'short', year: 'numeric' }).format(addDays(start, 4))}`;

export function SchoolPage() {
  const session = useAuthSession();
  const family = useFamilyMembers();
  const [params, setParams] = useSearchParams();
  const [start, setStart] = useState(() => weekStart(new Date()));
  const [mobileView, setMobileView] = useState<'overview' | 'plan'>(() => params.get('ansicht') === 'plan' ? 'plan' : 'overview');
  const board = useSchoolBoard(localDate(addDays(start, -14)), localDate(addDays(start, 48)));
  const students = useMemo(() => {
    const active = (family.data ?? []).filter(member => member.isActive);
    const children = active.filter(member => member.role === 'CHILD');
    return children.length ? children : active;
  }, [family.data]);
  const user = session.data?.user;
  const isAdult = isAdultRole(user?.role);
  const [memberId, setMemberId] = useState(() => params.get('kind') ?? '');
  const [lessonOpen, setLessonOpen] = useState(false);
  const [lessonWeekday, setLessonWeekday] = useState(1);
  const [editingLesson, setEditingLesson] = useState<SchoolLesson | null>(null);
  const [itemOpen, setItemOpen] = useState(false);
  const [itemType, setItemType] = useState<SchoolItemType>('HOMEWORK');
  const [editingItem, setEditingItem] = useState<SchoolItem | null>(null);
  const deleteLesson = useDeleteSchoolLesson();
  const deleteItem = useDeleteSchoolItem();
  const toggle = useToggleSchoolItem();
  const commitLessonDelete = useCallback((id: string) => deleteLesson.mutateAsync(id), [deleteLesson.mutateAsync]);
  const commitItemDelete = useCallback((id: string) => deleteItem.mutateAsync(id), [deleteItem.mutateAsync]);
  const commitToggle = useCallback((id: string) => toggle.mutateAsync(id), [toggle.mutateAsync]);
  const deferredDelete = useDeferredSchoolDelete(commitLessonDelete, commitItemDelete);
  const deferredToggle = useDeferredSchoolToggle(commitToggle);

  useEffect(() => {
    if (!students.length) return;
    setMemberId(current => user?.role === 'CHILD' ? user.id : students.some(member => member.id === params.get('kind')) ? params.get('kind')! : students.some(member => member.id === current) ? current : students[0].id);
  }, [params, students, user]);

  if (family.isLoading || board.isLoading) {
    return <div className="fh-school-loading"><Skeleton variant="rounded" height={88} /><Skeleton variant="rounded" height={320} /><Typography>Schultasche wird gepackt …</Typography></div>;
  }
  if (family.isError || board.isError || !board.data) {
    return <Alert severity="error" action={<Button color="inherit" onClick={() => { void family.refetch(); void board.refetch(); }}>Nochmal</Button>}>Die Schulübersicht konnte nicht geladen werden.</Alert>;
  }
  if (!students.length) {
    return <Alert severity="info" action={<Button color="inherit" href="/family">Zur Familie</Button>}>Legt zuerst ein aktives Familienmitglied an, um einen Stundenplan zu erstellen.</Alert>;
  }

  const lessons = board.data.lessons.filter(lesson => lesson.member.id === memberId);
  const sourceItems = board.data.items.filter(item => item.member.id === memberId);
  const pendingDeletes = deferredDelete.pendingIds;
  const visibleLessons = lessons.filter(lesson => !pendingDeletes.has(lesson.id));
  const visibleItems = sourceItems.filter(item => !pendingDeletes.has(item.id)).map(item => {
    if (!deferredToggle.pending.has(item.id)) return item;
    return { ...item, completedAt: deferredToggle.pending.get(item.id) ? new Date().toISOString() : null };
  });
  const openLesson = (weekday: number, lesson: SchoolLesson | null = null) => { setLessonWeekday(weekday); setEditingLesson(lesson); setLessonOpen(true); };
  const openItem = (type: SchoolItemType, item: SchoolItem | null = null) => { setItemType(type); setEditingItem(item); setItemOpen(true); };
  const selectMember = (id: string) => { setMemberId(id); const next = new URLSearchParams(params); next.set('kind', id); setParams(next, { replace: true }); };
  const selectMobileView = (view: 'overview' | 'plan') => { setMobileView(view); const next = new URLSearchParams(params); next.set('ansicht', view); setParams(next, { replace: true }); };
  const closeLesson = () => { setLessonOpen(false); setEditingLesson(null); };
  const closeItem = () => { setItemOpen(false); setEditingItem(null); };
  const undoId = deferredToggle.activeId ?? deferredDelete.activeId;
  const undoMessage = deferredToggle.message ?? deferredDelete.message;
  const undoSeconds = deferredToggle.message ? deferredToggle.seconds : deferredDelete.seconds;
  const openCountByMember = Object.fromEntries((family.data ?? []).map(member => [member.id, board.data!.items.filter(item => item.member.id === member.id && !item.completedAt).length]));
  const selectedMember = students.find(member => member.id === memberId) ?? students[0];

  return (
    <main className="fh-atelier-school-page">
      <SchoolHeader memberName={selectedMember.name} weekNumber={isoWeekNumber(start)} openCount={visibleItems.filter(item => !item.completedAt).length} onAddHomework={() => openItem('HOMEWORK')} onAddTest={() => openItem('TEST')} />
      <SchoolToolbar members={students} memberId={memberId} currentUserId={user?.id} openCountByMember={openCountByMember} label={weekLabel(start)} onMember={selectMember} onPrevious={() => setStart(addDays(start, -7))} onNext={() => setStart(addDays(start, 7))} onToday={() => setStart(weekStart(new Date()))} />
      <div className="fh-school-mobile-segment" role="tablist" aria-label="Schulansicht"><button className={mobileView === 'overview' ? 'is-selected' : ''} type="button" role="tab" aria-selected={mobileView === 'overview'} onClick={() => selectMobileView('overview')}>Überblick</button><button className={mobileView === 'plan' ? 'is-selected' : ''} type="button" role="tab" aria-selected={mobileView === 'plan'} onClick={() => selectMobileView('plan')}>Stundenplan</button></div>
      <div className={`fh-school-layout is-mobile-${mobileView}`}>
        <section className="fh-school-main">
          <section className="fh-school-timetable">
            <Stack className="fh-school-section-heading" direction="row" justifyContent="space-between" alignItems="center"><Stack direction="row" alignItems="center" gap={1}><Typography className="fh-school-card-title">Stundenplan · {selectedMember.name}</Typography>{!isAdult && <Typography className="fh-school-child-hint"><LockRounded /> Den Stundenplan pflegen die Eltern.</Typography>}</Stack><Typography className="fh-school-count">{visibleLessons.length} Stunden</Typography></Stack>
            <TimetableGrid start={start} lessons={visibleLessons} canManage={isAdult} onAdd={openLesson} onEdit={lesson => openLesson(lesson.weekday, lesson)} />
            <div className="fh-school-days">{schoolWeekdays.map((day, index) => <TimetableDayCard key={day.value} label={day.label} dateLabel={new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'short' }).format(addDays(start, index))} lessons={visibleLessons.filter(lesson => lesson.weekday === day.value)} canManage={isAdult} isToday={localDate(addDays(start, index)) === localDate(new Date())} onAdd={() => openLesson(day.value)} onEdit={lesson => openLesson(day.value, lesson)} />)}</div>
          </section>
        </section>
        <aside className="fh-school-side"><SchoolBagCard lessons={visibleLessons} items={visibleItems} referenceDate={new Date()} /><SchoolItemList items={visibleItems} currentUserId={user?.id} isAdult={isAdult} onToggle={item => deferredToggle.schedule(item.id, item.title, !Boolean(item.completedAt))} onEdit={item => openItem(item.itemType, item)} /></aside>
      </div>
      <SchoolLessonDialog open={lessonOpen} lesson={editingLesson} members={students} memberId={memberId} defaultWeekday={lessonWeekday} onClose={closeLesson} onDelete={lesson => { closeLesson(); deferredDelete.schedule('lesson', lesson.id, lesson.subject); }} />
      <SchoolItemDialog open={itemOpen} item={editingItem} type={itemType} members={students} memberId={user?.role === 'CHILD' ? user.id : memberId} ownMemberOnly={user?.role === 'CHILD'} onClose={closeItem} onDelete={item => { closeItem(); deferredDelete.schedule('item', item.id, item.title); }} />
      {undoMessage && undoId && <div className="fh-school-undo" role="status" aria-live="polite"><Typography>{undoMessage} · {undoSeconds} Sekunden</Typography><Button size="small" onClick={() => deferredToggle.activeId ? deferredToggle.undo(undoId) : deferredDelete.undo(undoId)}>Rückgängig</Button></div>}
    </main>
  );
}
