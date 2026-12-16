import { ChecklistRounded } from '@mui/icons-material';
import { Box, Typography } from '@mui/material';
import { AvatarRing } from '../../../../components/atoms/AvatarRing';
import { CheckControl } from '../../../../components/atoms/CheckControl';
import { MemberAvatar } from '../../../../components/atoms/MemberAvatar';
import { MetaChip } from '../../../../components/atoms/MetaChip';
import { DeferredToast } from '../../../../components/molecules/DeferredToast';
import { WidgetCard } from '../../../../components/molecules/WidgetCard';
import type { FamilyMember } from '../../../family/types/familyMember';
import { progressOf, useDayBoard } from '../../../tasks/hooks/useDayBoard';

export function TasksWidget({ members, personId }: { members: FamilyMember[]; personId: string }) {
  const board = useDayBoard();
  const shown = personId ? board.entries.filter(entry => entry.member?.id === personId) : board.entries;
  const children = members.filter(member => member.role === 'CHILD' && (!personId || member.id === personId));
  return (
    <WidgetCard title="Aufgaben & Routinen" icon={<ChecklistRounded />} link={{ to: '/tasks', label: 'Alle' }} query={board}>
      {children.length > 0 && <Box className="fh-kid-progress">
        {children.map(child => {
          const progress = progressOf(board.entries, child.id);
          return <span key={child.id}><AvatarRing person={child} {...progress} /><span><strong>{child.name}</strong><small>{progress.total ? `${progress.completed} von ${progress.total}` : 'frei'}</small></span></span>;
        })}
      </Box>}
      {shown.length === 0 && <Typography className="fh-widget-empty">Heute ist alles frei.</Typography>}
      <ul className="fh-widget-rows">
        {shown.slice(0, 4).map(entry => (
          <li key={entry.id} className={entry.done ? 'is-done' : undefined}>
            <CheckControl checked={entry.done} disabled={entry.done || entry.waiting || !entry.allowed} label={`${entry.title} erledigen`} onChange={() => board.complete(entry)} />
            <Typography component="span" noWrap>{entry.title}</Typography>
            {entry.waiting ? <MetaChip tone="waiting">Wartet</MetaChip> : entry.overdue ? <MetaChip tone="overdue">überfällig</MetaChip> : entry.points > 0 && <MetaChip tone="stars">+{entry.points} ★</MetaChip>}
            {entry.member && <MemberAvatar name={entry.member.name} color={entry.member.color} title={entry.member.name} />}
          </li>
        ))}
      </ul>
      <DeferredToast deferred={board.deferred} message={board.message} error={board.error} />
    </WidgetCard>
  );
}
