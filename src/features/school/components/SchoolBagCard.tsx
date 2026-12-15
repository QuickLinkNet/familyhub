import { BackpackRounded, CheckRounded } from '@mui/icons-material';
import { Stack, Typography } from '@mui/material';
import type { CSSProperties } from 'react';
import type { SchoolItem, SchoolLesson } from '../types/school';
import { subjectAccent } from '../utils/schoolPresentation';

export function SchoolBagCard({ lessons, items }: { lessons: SchoolLesson[]; items: SchoolItem[] }) {
  const nextLesson = lessons.sort((a, b) => a.startsAt.localeCompare(b.startsAt))[0];
  const dueItems = items.filter(item => !item.completedAt).slice(0, 4);
  return <section className="fh-school-bag"><Stack direction="row" alignItems="center" gap={1}><BackpackRounded /><Typography className="fh-school-card-title">In den Ranzen</Typography></Stack><Typography className="fh-school-card-note">Für den nächsten Schultag</Typography>{nextLesson && <div className="fh-school-next-lesson" style={{ '--school-accent': subjectAccent(nextLesson).base } as CSSProperties}><span className="fh-school-next-time">{nextLesson.startsAt}</span><strong>{nextLesson.subject}</strong><small>{nextLesson.room || 'Unterricht'}</small></div>}<Stack className="fh-school-bag-items" spacing={0.5}>{dueItems.map(item => <div key={item.id}><CheckRounded /> <span>{item.title}</span></div>)}</Stack>{!nextLesson && !dueItems.length && <Typography className="fh-school-empty-copy">Alles gepackt – morgen kann kommen.</Typography>}</section>;
}
