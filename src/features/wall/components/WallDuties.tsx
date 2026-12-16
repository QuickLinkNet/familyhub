import { Box, Typography } from '@mui/material';
import { AvatarRing } from '../../../components/atoms/AvatarRing';
import { CheckControl } from '../../../components/atoms/CheckControl';
import { MetaChip } from '../../../components/atoms/MetaChip';
import { DeferredToast } from '../../../components/molecules/DeferredToast';
import { FitList } from '../../../components/organisms/FitList';
import type { FamilyMember } from '../../family/types/familyMember';
import { useRewards } from '../../rewards/hooks/useRewards';
import { progressOf, useDayBoard, type DayEntry } from '../../tasks/hooks/useDayBoard';
import { WallPanel } from './WallPanel';

const maxColumns = 3;

function entryNote(entry: DayEntry) {
  if (entry.waiting) return 'wartet auf Kontrolle';
  if (entry.overdue) return 'überfällig';
  return entry.points ? `+${entry.points} ★` : '';
}

/** Je Kind eine Spalte mit Ring, Sternen und allem, was heute ansteht. Freie Spalten füllen Erwachsene. */
export function WallDuties({ members }: { members: FamilyMember[] }) {
  const board = useDayBoard();
  const rewards = useRewards();
  const children = members.filter(member => member.role === 'CHILD');
  const busyAdults = members.filter(member => member.role !== 'CHILD' && board.entries.some(entry => entry.member?.id === member.id));
  const people = [...children, ...busyAdults].slice(0, Math.max(maxColumns, children.length));
  const shown = board.entries.filter(entry => people.some(person => person.id === entry.member?.id));
  const others = board.entries.filter(entry => !entry.done && !shown.includes(entry)).length;
  return (
    <WallPanel title="Wer macht was?" query={board} meta={<>
      <MetaChip tone="stars">{shown.filter(entry => entry.done).length} von {shown.length} geschafft</MetaChip>
      {others > 0 && <MetaChip>+{others} für die anderen</MetaChip>}
    </>}>
      <Box className="fh-wall-people">
        {people.map(person => {
          const entries = shown.filter(entry => entry.member?.id === person.id);
          const stars = rewards.data?.balances.find(balance => balance.member.id === person.id)?.points;
          return (
            <Box key={person.id} className="fh-wall-person" component="section" aria-label={person.name}>
              <AvatarRing person={person} {...progressOf(board.entries, person.id)} size={104} />
              <Typography component="h3">{person.name}</Typography>
              {person.role === 'CHILD' && stars !== undefined && <Typography className="fh-wall-stars"><span>★</span> {stars} Sterne</Typography>}
              {entries.length === 0 && <Typography className="fh-widget-empty">Heute frei</Typography>}
              <FitList>
                {entries.map(entry => (
                  <div key={entry.id} className={`fh-wall-duty${entry.done ? ' is-done' : ''}`}>
                    <CheckControl checked={entry.done} disabled={entry.done || entry.waiting || !entry.allowed} label={`${entry.title} erledigen`} onChange={() => board.complete(entry)} />
                    <span><strong>{entry.title}</strong>{entryNote(entry) && <small>{entryNote(entry)}</small>}</span>
                  </div>
                ))}
              </FitList>
            </Box>
          );
        })}
      </Box>
      <DeferredToast deferred={board.deferred} message={board.message} error={board.error} />
    </WallPanel>
  );
}
