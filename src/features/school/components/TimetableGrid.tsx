import { AddRounded, MenuBookRounded } from '@mui/icons-material';
import type { CSSProperties } from 'react';
import type { SchoolItem, SchoolItemType, SchoolLesson } from '../types/school';
import { schoolWeekdays } from '../constants/schoolOptions';
import { addDays, localDate } from '../utils/schoolDates';
import { LessonCard } from './LessonCard';

interface Props {
  start: Date;
  lessons: SchoolLesson[];
  items: SchoolItem[];
  canManage: boolean;
  editing: boolean;
  onAdd: (weekday: number) => void;
  onEdit: (lesson: SchoolLesson) => void;
}

const minutes = (value: string) => { const [hour, minute] = value.split(':').map(Number); return hour * 60 + minute; };
const percent = (value: number, min: number, span: number) => `${((value - min) / span) * 100}%`;
const sorted = (lessons: SchoolLesson[]) => lessons.slice().sort((a, b) => a.startsAt.localeCompare(b.startsAt));

export function TimetableGrid({ start, lessons, items, canManage, editing, onAdd, onEdit }: Props) {
  const columns = schoolWeekdays.map((day, index) => ({ ...day, date: addDays(start, index), lessons: sorted(lessons.filter(lesson => lesson.weekday === day.value)) }));
  const min = lessons.length ? Math.min(...lessons.map(lesson => minutes(lesson.startsAt))) - 15 : 7 * 60 + 45;
  const max = lessons.length ? Math.max(...lessons.map(lesson => minutes(lesson.endsAt))) + 15 : 13 * 60;
  const span = Math.max(60, max - min);
  const labels = [...new Set(lessons.map(lesson => lesson.startsAt))].sort();
  const markerKinds = (lesson: SchoolLesson, date: Date): SchoolItemType[] => [...new Set(items
    .filter(item => !item.completedAt && item.dueDate === localDate(date) && item.subject.localeCompare(lesson.subject, 'de', { sensitivity: 'base' }) === 0)
    .map(item => item.itemType))];
  return <div className={`fh-school-grid${editing ? ' is-editing' : ''}`} role="table" aria-label="Wochenstundenplan">
    <div className="fh-school-grid-corner"><MenuBookRounded /></div>
    {columns.map(column => <div className={`fh-school-grid-day${localDate(column.date) === localDate(new Date()) ? ' is-today' : ''}`} role="columnheader" key={column.value}>
      <span>{column.short}</span><strong>{column.date.getDate()}</strong><small>{column.lessons.length} Std.</small>
    </div>)}
    <div className="fh-school-time-axis" aria-hidden="true">{labels.map(label => <span key={label} style={{ top: percent(minutes(label), min, span) }}>{label}</span>)}</div>
    {columns.map(column => <div className="fh-school-day-canvas" role="cell" key={column.value}>
      {column.lessons.slice(0, -1).map((lesson, index) => {
        const next = column.lessons[index + 1];
        const gap = minutes(next.startsAt) - minutes(lesson.endsAt);
        if (gap < 15) return null;
        return <span className="fh-school-break" key={`${lesson.id}-break`} style={{ top: percent(minutes(lesson.endsAt), min, span), height: `${(gap / span) * 100}%` }}>{gap >= 30 ? 'Mittag' : 'Pause'}</span>;
      })}
      {column.lessons.map(lesson => {
        const top = minutes(lesson.startsAt);
        const height = Math.max(34, ((minutes(lesson.endsAt) - top) / span) * 430);
        const dayKey = localDate(column.date);
        const todayKey = localDate(new Date());
        const past = dayKey < todayKey || (dayKey === todayKey && minutes(lesson.endsAt) < new Date().getHours() * 60 + new Date().getMinutes());
        return <div className="fh-school-lesson-position" key={lesson.id} style={{ top: percent(top, min, span), height: `${height}px` } as CSSProperties}><LessonCard lesson={lesson} markers={markerKinds(lesson, column.date)} past={past} canManage={canManage} editing={editing} compact onEdit={() => onEdit(lesson)} /></div>;
      })}
      {canManage && editing && <button className="fh-school-grid-add" type="button" onClick={() => onAdd(column.value)} aria-label={`Stunde am ${column.label} hinzufügen`}><AddRounded /> Stunde</button>}
    </div>)}
  </div>;
}
