import { AddRounded } from '@mui/icons-material';
import { IconButton, Stack, Typography } from '@mui/material';
import type { SchoolLesson } from '../types/school';
import { LessonCard } from './LessonCard';

interface Props { label: string; dateLabel: string; lessons: SchoolLesson[]; canManage: boolean; editing: boolean; mobileSelected: boolean; onAdd: () => void; onEdit: (lesson: SchoolLesson) => void; isToday?: boolean }

export function TimetableDayCard({ label, dateLabel, lessons, canManage, editing, mobileSelected, onAdd, onEdit, isToday }: Props) {
  return <section className={`fh-school-day${isToday ? ' is-today' : ''}${mobileSelected ? ' is-mobile-selected' : ''}`}>
    <header className="fh-school-day-header"><Stack><Typography className="fh-school-day-label">{label}</Typography><Typography className="fh-school-day-date">{dateLabel}</Typography></Stack>{canManage && editing && <IconButton aria-label={`Stunde am ${label} hinzufügen`} onClick={onAdd}><AddRounded /></IconButton>}</header>
    <Stack className="fh-school-day-lessons" spacing={1}>{lessons.length ? lessons.map(lesson => <LessonCard key={lesson.id} lesson={lesson} canManage={canManage} editing={editing} onEdit={() => onEdit(lesson)} />) : canManage && editing ? <button className="fh-school-day-empty" type="button" onClick={onAdd}><AddRounded /><span>Stunde eintragen</span></button> : <Typography className="fh-school-day-empty-copy">Keine Stunde</Typography>}</Stack>
  </section>;
}
