import { BackpackRounded, CheckRounded } from '@mui/icons-material';
import { Stack, Typography } from '@mui/material';
import type { CSSProperties } from 'react';
import type { SchoolItem, SchoolLesson } from '../types/school';
import { schoolWeekdays } from '../constants/schoolOptions';
import { localDate, nextSchoolDay } from '../utils/schoolDates';
import { subjectAccent } from '../utils/schoolPresentation';

interface Props {
  lessons: SchoolLesson[];
  items: SchoolItem[];
  referenceDate?: Date;
}

export function SchoolBagCard({ lessons, items, referenceDate = new Date() }: Props) {
  const weekdaysWithLessons = [...new Set(lessons.map(lesson => lesson.weekday))];
  const target = nextSchoolDay(referenceDate, weekdaysWithLessons.length ? weekdaysWithLessons : schoolWeekdays.map(day => day.value));
  const nextLessons = target
    ? lessons.filter(lesson => lesson.weekday === target.weekday).slice().sort((a, b) => a.startsAt.localeCompare(b.startsAt))
    : [];
  const dueDate = target ? localDate(target.date) : '';
  const dueItems = items.filter(item => !item.completedAt && item.dueDate === dueDate);
  const targetLabel = target
    ? new Intl.DateTimeFormat('de-DE', { weekday: 'long', day: 'numeric', month: 'short' }).format(target.date)
    : 'dem nächsten Schultag';
  const subjects = [...new Set(nextLessons.map(lesson => lesson.subject))];

  return (
    <section className="fh-school-bag">
      <Stack direction="row" alignItems="center" gap={1}>
        <BackpackRounded />
        <Typography className="fh-school-card-title">In den Ranzen</Typography>
      </Stack>
      <Typography className="fh-school-card-note">Für {targetLabel}</Typography>
      {nextLessons.length > 0 && (
        <div className="fh-school-next-lessons">
          <Typography className="fh-school-bag-label">Unterricht</Typography>
          <Stack className="fh-school-subject-chips" direction="row" flexWrap="wrap" gap={0.75}>
            {subjects.map(subject => <span key={subject}>{subject}</span>)}
          </Stack>
          {nextLessons.map(lesson => (
            <div className="fh-school-next-lesson" key={lesson.id} style={{ '--school-accent': subjectAccent(lesson).base } as CSSProperties}>
              <span className="fh-school-next-time">{lesson.startsAt}</span>
              <strong>{lesson.subject}</strong>
              <small>{lesson.room || 'Unterricht'}</small>
            </div>
          ))}
        </div>
      )}
      {dueItems.length > 0 && (
        <div className="fh-school-bag-deadlines">
          <Typography className="fh-school-bag-label">Mitnehmen</Typography>
          <Stack className="fh-school-bag-items" spacing={0.5}>
            {dueItems.map(item => <div key={item.id}><CheckRounded /><span>{item.title}</span></div>)}
          </Stack>
        </div>
      )}
      {!nextLessons.length && !dueItems.length && <Typography className="fh-school-empty-copy">Alles gepackt – morgen kann kommen.</Typography>}
    </section>
  );
}
