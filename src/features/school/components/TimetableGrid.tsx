import { AddRounded, MenuBookRounded } from '@mui/icons-material';
import { Stack, Typography } from '@mui/material';
import type { SchoolLesson } from '../types/school';
import { schoolWeekdays } from '../constants/schoolOptions';
import { addDays, localDate } from '../utils/schoolDates';
import { LessonCard } from './LessonCard';

interface Props {
  start: Date;
  lessons: SchoolLesson[];
  canManage: boolean;
  onAdd: (weekday: number) => void;
  onEdit: (lesson: SchoolLesson) => void;
}

const sortLessons = (lessons: SchoolLesson[]) => lessons.slice().sort((a, b) => a.startsAt.localeCompare(b.startsAt));

export function TimetableGrid({ start, lessons, canManage, onAdd, onEdit }: Props) {
  const columns = schoolWeekdays.map(day => ({ ...day, lessons: sortLessons(lessons.filter(lesson => lesson.weekday === day.value)) }));
  const rows = Math.max(1, ...columns.map(column => column.lessons.length));
  const dateFormatter = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'short' });
  return <div className="fh-school-grid" role="table" aria-label="Wochenstundenplan">
    <div className="fh-school-grid-corner"><MenuBookRounded /></div>
    {columns.map((column, index) => <div className={`fh-school-grid-day${localDate(addDays(start, index)) === localDate(new Date()) ? ' is-today' : ''}`} role="columnheader" key={column.value}>
      <span>{column.label.slice(0, 2)}</span><strong>{dateFormatter.format(addDays(start, index))}</strong><small>{column.lessons.length} Std.</small>
    </div>)}
    {Array.from({ length: rows }, (_, row) => <div className="fh-school-grid-row" role="row" key={row}>
      <div className="fh-school-grid-index"><strong>{row + 1}.</strong><small>{columns.find(column => column.lessons[row])?.lessons[row]?.startsAt ?? '—'}</small></div>
      {columns.map(column => {
        const lesson = column.lessons[row];
        return <div className="fh-school-grid-cell" key={`${column.value}-${row}`} role="cell">
          {lesson ? <LessonCard lesson={lesson} canManage={canManage} compact onEdit={() => onEdit(lesson)} /> : canManage ? <button className="fh-school-grid-empty" type="button" onClick={() => onAdd(column.value)} aria-label={`${column.label}, Stunde ${row + 1} hinzufügen`}><AddRounded /></button> : <span className="fh-school-grid-empty-readonly" />}
        </div>;
      })}
    </div>)}
    <Stack className="fh-school-grid-hint" direction="row" alignItems="center" gap={1}><Typography>Zeiten aus eurem Wochenmuster</Typography></Stack>
  </div>;
}
