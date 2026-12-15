import { EditRounded, MeetingRoomRounded, PersonRounded } from '@mui/icons-material';
import { IconButton, Stack, Typography } from '@mui/material';
import type { CSSProperties } from 'react';
import type { SchoolLesson } from '../types/school';
import { subjectAccent } from '../utils/schoolPresentation';

export function LessonCard({ lesson, canManage, compact = false, onEdit }: { lesson: SchoolLesson; canManage: boolean; compact?: boolean; onEdit: () => void }) {
  const accent = subjectAccent(lesson);
  return <article className={`fh-school-lesson${compact ? ' is-compact' : ''}`} style={{ '--school-accent': accent.base, '--school-accent-soft': accent.soft } as CSSProperties}>
    <Stack direction="row" alignItems="center" gap={1}><Typography className="fh-school-lesson-subject">{lesson.subject}</Typography>{canManage && <IconButton size="small" aria-label={`${lesson.subject} bearbeiten`} onClick={onEdit}><EditRounded fontSize="small" /></IconButton>}</Stack>
    <Typography className="fh-school-lesson-time">{lesson.startsAt}–{lesson.endsAt}</Typography>
    {(lesson.room || lesson.teacher) && <Stack className="fh-school-lesson-meta" direction="row" flexWrap="wrap" gap={1.5}>{lesson.room && <span><MeetingRoomRounded />{lesson.room}</span>}{lesson.teacher && <span><PersonRounded />{lesson.teacher}</span>}</Stack>}
  </article>;
}
