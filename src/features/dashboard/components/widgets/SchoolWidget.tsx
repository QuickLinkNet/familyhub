import { SchoolRounded } from '@mui/icons-material';
import { Box, Typography } from '@mui/material';
import { MemberAvatar } from '../../../../components/atoms/MemberAvatar';
import { MetaChip } from '../../../../components/atoms/MetaChip';
import { WidgetCard } from '../../../../components/molecules/WidgetCard';
import { addDays, daysBetween, localDate, shortWeekday } from '../../../../utils/dates';
import type { FamilyMember } from '../../../family/types/familyMember';
import { useSchoolBoard } from '../../../school/hooks/useSchool';

export function SchoolWidget({ now, members, personId }: { now: Date; members: FamilyMember[]; personId: string }) {
  const today = localDate(now);
  const board = useSchoolBoard(today, localDate(addDays(now, 14)));
  const tomorrow = addDays(now, 1).getDay() || 7;
  const children = members.filter(member => member.role === 'CHILD' && (!personId || member.id === personId)).map(child => ({
    child,
    items: (board.data?.items ?? []).filter(item => item.member.id === child.id && !item.completedAt).sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    lessons: (board.data?.lessons ?? []).filter(lesson => lesson.member.id === child.id && lesson.weekday === tomorrow).sort((a, b) => a.startsAt.localeCompare(b.startsAt)),
  })).filter(entry => entry.items.length || entry.lessons.length);
  return (
    <WidgetCard title="Schule" icon={<SchoolRounded />} link={{ to: '/school', label: 'Woche' }} query={board}>
      {children.length === 0 && <Typography className="fh-widget-empty">In den nächsten Tagen steht nichts an.</Typography>}
      {children.slice(0, 3).map(({ child, items, lessons }) => (
        <Box key={child.id} className="fh-school-kid">
          <MemberAvatar name={child.name} color={child.color} />
          <Box minWidth={0}>
            <strong>{child.name}</strong>
            <Box className="fh-chip-row">
              {items.slice(0, 2).map(item => <MetaChip key={item.id} tone={daysBetween(today, item.dueDate) <= 2 ? 'overdue' : undefined}>{item.subject}{item.itemType === 'TEST' ? '-Test' : ''} · {shortWeekday(item.dueDate)}</MetaChip>)}
              {items.length > 2 && <MetaChip>+{items.length - 2}</MetaChip>}
            </Box>
            {lessons.length > 0 && <Box className="fh-lesson-tiles" role="img" aria-label={`Morgen: ${lessons.map(lesson => lesson.subject).join(', ')}`}>
              {lessons.slice(0, 6).map(lesson => <span key={lesson.id} className={items.some(item => item.subject === lesson.subject) ? 'is-due' : undefined} title={lesson.subject}>{lesson.subject.slice(0, 2)}</span>)}
            </Box>}
          </Box>
        </Box>
      ))}
    </WidgetCard>
  );
}
