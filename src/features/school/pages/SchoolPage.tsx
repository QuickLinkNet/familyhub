import { Alert, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Stack, Typography } from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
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
import { useDeleteSchoolItem, useDeleteSchoolLesson, useSchoolBoard, useToggleSchoolItem } from '../hooks/useSchool';
import { useDeferredSchoolDelete } from '../hooks/useDeferredSchoolDelete';
import type { SchoolItem, SchoolItemType, SchoolLesson } from '../types/school';
import { addDays, localDate, weekStart } from '../utils/schoolDates';
import { isAdultRole } from '../utils/schoolPresentation';

const weekLabel = (start: Date) => `${new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'short' }).format(start)} – ${new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'short', year: 'numeric' }).format(addDays(start, 4))}`;

export function SchoolPage() {
  const session = useAuthSession();
  const family = useFamilyMembers();
  const [start, setStart] = useState(() => weekStart(new Date()));
  const board = useSchoolBoard(localDate(addDays(start, -14)), localDate(addDays(start, 48)));
  const students = useMemo(() => {
    const active = (family.data ?? []).filter(member => member.isActive);
    const children = active.filter(member => member.role === 'CHILD');
    return children.length ? children : active;
  }, [family.data]);
  const user = session.data?.user;
  const isAdult = isAdultRole(user?.role);
  const [memberId, setMemberId] = useState('');
  const [lessonOpen, setLessonOpen] = useState(false);
  const [lessonWeekday, setLessonWeekday] = useState(1);
  const [editingLesson, setEditingLesson] = useState<SchoolLesson | null>(null);
  const [itemOpen, setItemOpen] = useState(false);
  const [itemType, setItemType] = useState<SchoolItemType>('HOMEWORK');
  const [editingItem, setEditingItem] = useState<SchoolItem | null>(null);
  const [deleting, setDeleting] = useState<{ kind: 'lesson'; value: SchoolLesson } | { kind: 'item'; value: SchoolItem } | null>(null);
  const deleteLesson = useDeleteSchoolLesson();
  const deleteItem = useDeleteSchoolItem();
  const toggle = useToggleSchoolItem();
  const deferred = useDeferredSchoolDelete(id => deleteLesson.mutateAsync(id), id => deleteItem.mutateAsync(id));

  useEffect(() => {
    if (!students.length) return;
    setMemberId(current => user?.role === 'CHILD'
      ? user.id
      : students.some(member => member.id === current) ? current : students[0].id);
  }, [students, user]);

  if (family.isLoading || board.isLoading) {
    return <div className="fh-school-loading"><CircularProgress /><Typography>Schultasche wird gepackt …</Typography></div>;
  }
  if (family.isError || board.isError || !board.data) {
    return <Alert severity="error">Die Schulübersicht konnte nicht geladen werden.</Alert>;
  }
  if (!students.length) {
    return <Alert severity="info">Legt zuerst ein aktives Familienmitglied an, um einen Stundenplan zu erstellen.</Alert>;
  }

  const lessons = board.data.lessons.filter(lesson => lesson.member.id === memberId);
  const items = isAdult ? board.data.items.filter(item => item.member.id === memberId) : board.data.items;
  const hiddenIds = deferred.pendingIds;
  const visibleLessons = lessons.filter(lesson => !hiddenIds.has(lesson.id));
  const visibleItems = items.filter(item => !hiddenIds.has(item.id));
  const openLesson = (weekday: number, lesson: SchoolLesson | null = null) => {
    setLessonWeekday(weekday);
    setEditingLesson(lesson);
    setLessonOpen(true);
  };
  const openItem = (type: SchoolItemType, item: SchoolItem | null = null) => {
    setItemType(type);
    setEditingItem(item);
    setItemOpen(true);
  };
  const closeLesson = () => { setLessonOpen(false); setEditingLesson(null); };
  const closeItem = () => { setItemOpen(false); setEditingItem(null); };

  return (
    <main className="fh-atelier-school-page">
      <SchoolHeader onAddHomework={() => openItem('HOMEWORK')} onAddTest={() => openItem('TEST')} />
      <SchoolToolbar
        members={students}
        memberId={memberId}
        label={weekLabel(start)}
        onMember={setMemberId}
        onPrevious={() => setStart(addDays(start, -7))}
        onNext={() => setStart(addDays(start, 7))}
        onToday={() => setStart(weekStart(new Date()))}
      />
      <div className="fh-school-layout">
        <section className="fh-school-main">
          <section className="fh-school-timetable">
            <Stack className="fh-school-section-heading" direction="row" justifyContent="space-between" alignItems="center">
              <Typography className="fh-school-card-title">Wochenstundenplan</Typography>
              <Typography className="fh-school-count">{visibleLessons.length} Stunden</Typography>
            </Stack>
            <div className="fh-school-days">
              {schoolWeekdays.map((day, index) => (
                <TimetableDayCard
                  key={day.value}
                  label={day.label}
                  dateLabel={new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'short' }).format(addDays(start, index))}
                  lessons={visibleLessons.filter(lesson => lesson.weekday === day.value)}
                  canManage={isAdult}
                  isToday={localDate(addDays(start, index)) === localDate(new Date())}
                  onAdd={() => openLesson(day.value)}
                  onEdit={lesson => openLesson(day.value, lesson)}
                />
              ))}
            </div>
          </section>
          <SchoolItemList
            items={visibleItems}
            currentUserId={user?.id}
            isAdult={isAdult}
            onToggle={item => toggle.mutate(item.id)}
            onEdit={item => openItem(item.itemType, item)}
          />
        </section>
        <aside className="fh-school-side">
          <SchoolBagCard lessons={visibleLessons} items={visibleItems} />
          <section className="fh-school-side-card">
            <Typography className="fh-school-card-title">Woche im Blick</Typography>
            <Typography className="fh-school-card-note">{visibleItems.filter(item => !item.completedAt).length} offene Einträge</Typography>
          </section>
        </aside>
      </div>
      <SchoolLessonDialog
        open={lessonOpen}
        lesson={editingLesson}
        members={students}
        memberId={memberId}
        defaultWeekday={lessonWeekday}
        onClose={closeLesson}
        onDelete={lesson => { closeLesson(); setDeleting({ kind: 'lesson', value: lesson }); }}
      />
      <SchoolItemDialog
        open={itemOpen}
        item={editingItem}
        type={itemType}
        members={students}
        memberId={user?.role === 'CHILD' ? user.id : memberId}
        ownMemberOnly={user?.role === 'CHILD'}
        onClose={closeItem}
        onDelete={item => { closeItem(); setDeleting({ kind: 'item', value: item }); }}
      />
      <Dialog open={deleting !== null} onClose={() => setDeleting(null)}>
        <DialogTitle>Eintrag löschen?</DialogTitle>
        <DialogContent><Typography>Der Eintrag wird aus der Schulübersicht entfernt.</Typography></DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleting(null)}>Abbrechen</Button>
          <Button color="error" onClick={() => {
            if (!deleting) return;
            deferred.schedule(deleting.kind, deleting.value.id, deleting.kind === 'lesson' ? deleting.value.subject : deleting.value.title);
            setDeleting(null);
          }}>Löschen</Button>
        </DialogActions>
      </Dialog>
      {deferred.message && <div className="fh-school-undo">
        <Typography>{deferred.message} · {deferred.seconds} Sekunden</Typography>
        <Button size="small" onClick={() => deferred.undo([...deferred.pendingIds][0])}>Rückgängig</Button>
      </div>}
    </main>
  );
}
