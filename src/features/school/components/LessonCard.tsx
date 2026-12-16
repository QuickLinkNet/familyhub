import { EditRounded, MeetingRoomRounded, PersonRounded } from '@mui/icons-material';
import { IconButton, Stack, Typography } from '@mui/material';
import type { CSSProperties } from 'react';
import type { SchoolItemType, SchoolLesson } from '../types/school';
import { subjectAccent } from '../utils/schoolPresentation';

export function LessonCard({ lesson, canManage, compact = false, editing = false, past = false, markers = [], onEdit }: { lesson: SchoolLesson; canManage: boolean; compact?: boolean; editing?: boolean; past?: boolean; markers?: SchoolItemType[]; onEdit: () => void }) {
  const accent = subjectAccent(lesson);
  return <article className={`fh-school-lesson${compact ? ' is-compact' : ''}${past ? ' is-past' : ''}${editing ? ' is-editing' : ''}`} style={{ '--school-accent': accent.base, '--school-accent-soft': accent.soft } as CSSProperties}>
    <Stack direction="row" alignItems="center" gap={1}><Typography className="fh-school-lesson-subject">{lesson.subject}</Typography>{canManage && editing && <IconButton size="small" aria-label={`${lesson.subject} bearbeiten`} onClick={onEdit}><EditRounded fontSize="small" /></IconButton>}</Stack>
    <Typography className="fh-school-lesson-time">{lesson.startsAt}–{lesson.endsAt}</Typography>
    {(lesson.room || lesson.teacher) && <Stack className="fh-school-lesson-meta" direction="row" flexWrap="wrap" gap={1.5}>{lesson.room && <span><MeetingRoomRounded />{lesson.room}</span>}{lesson.teacher && <span><PersonRounded />{lesson.teacher}</span>}</Stack>}
    {markers.length > 0 && <Stack className="fh-school-lesson-markers" direction="row" gap={0.5}>{markers.map(marker => <span className={marker === 'TEST' ? 'is-test' : ''} key={marker}>{marker === 'TEST' ? 'Test' : 'HA'}</span>)}</Stack>}
  </article>;
}
