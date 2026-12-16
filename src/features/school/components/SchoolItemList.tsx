import { AssignmentTurnedInRounded } from '@mui/icons-material';
import { Stack, Typography } from '@mui/material';
import type { SchoolItem, SchoolLesson } from '../types/school';
import { SchoolItemCard } from './SchoolItemCard';
import { localDate } from '../utils/schoolDates';
import { subjectAccent } from '../utils/schoolPresentation';

interface Props {
  items: SchoolItem[];
  lessons: SchoolLesson[];
  currentUserId?: string;
  isAdult: boolean;
  onToggle: (item: SchoolItem) => void;
  onEdit: (item: SchoolItem) => void;
}

export function SchoolItemList({ items, lessons, currentUserId, isAdult, onToggle, onEdit }: Props) {
  const open = items.filter(item => !item.completedAt);
  const done = items.filter(item => item.completedAt);
  const today = localDate(new Date());
  const tomorrow = localDate(new Date(Date.now() + 86400000));
  const weekEnd = localDate(new Date(Date.now() + (7 - (new Date().getDay() || 7)) * 86400000));
  const groups = [
    { label: 'Überfällig', items: open.filter(item => item.dueDate < today) },
    { label: 'Heute', items: open.filter(item => item.dueDate === today) },
    { label: 'Morgen', items: open.filter(item => item.dueDate === tomorrow) },
    { label: 'Diese Woche', items: open.filter(item => item.dueDate > tomorrow && item.dueDate <= weekEnd) },
    { label: 'Später', items: open.filter(item => item.dueDate > weekEnd) },
  ].filter(group => group.items.length);
  const card = (item: SchoolItem) => {
    const own = item.member.id === currentUserId;
    const lesson = lessons.find(candidate => candidate.subject.localeCompare(item.subject, 'de', { sensitivity: 'base' }) === 0);
    return <SchoolItemCard key={item.id} item={item} accent={lesson ? subjectAccent(lesson).base : undefined} canEdit={isAdult || own} canToggle={isAdult || own} onToggle={() => onToggle(item)} onEdit={() => onEdit(item)} />;
  };
  return (
    <section className="fh-school-items">
      <Stack className="fh-school-section-heading" direction="row" justifyContent="space-between" alignItems="center">
        <Stack direction="row" alignItems="center" gap={1}><AssignmentTurnedInRounded /><Typography className="fh-school-card-title">Hausaufgaben & Tests</Typography></Stack>
        <Typography className="fh-school-count">{open.length} offen</Typography>
      </Stack>
      {open.length ? groups.map(group => <section className="fh-school-item-group" key={group.label}><Typography className="fh-school-group-label">{group.label} · {group.items.length}</Typography><Stack spacing={1}>{group.items.map(card)}</Stack></section>) : <div className="fh-school-empty-state"><AssignmentTurnedInRounded /><Typography>Alles erledigt – der Kopf ist frei.</Typography></div>}
      {done.length > 0 && <details className="fh-school-completed"><summary>Erledigt ({done.length})</summary><Stack spacing={1} mt={1}>{done.map(card)}</Stack></details>}
    </section>
  );
}
