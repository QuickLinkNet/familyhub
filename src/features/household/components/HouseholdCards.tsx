import { CheckRounded, GroupRounded } from '@mui/icons-material';
import { MeterBar } from '../../../components/atoms/MeterBar';
import { PanelCard } from '../../../components/molecules/PanelCard';
import { PersonRow } from '../../../components/molecules/PersonRow';
import { relativeMoment } from '../../../utils/dates';
import type { HouseholdView } from '../hooks/useHouseholdView';

/** Aktive Aufgaben je Person, ohne Rangfolge. */
export function WorkShareCard({ view }: { view: HouseholdView }) {
  const rows = view.members.map(member => ({ member, count: view.chores.filter(chore => chore.assignedMember.id === member.id).length }));
  const most = Math.max(1, ...rows.map(row => row.count));
  return (
    <PanelCard title="Wer macht wie viel?" icon={<GroupRounded />}>
      <div className="fh-person-rows" role="list">
        {rows.map(({ member, count }) => {
          const note = `${count} ${count === 1 ? 'Aufgabe' : 'Aufgaben'}`;
          return (
            <PersonRow key={member.id} inline person={member} title={member.name} note={note} highlighted={!view.isAdult && member.id === view.user?.id}>
              <MeterBar value={count} max={most} color={member.color} label={`${member.name}: ${note}`} />
            </PersonRow>
          );
        })}
      </div>
    </PanelCard>
  );
}

export function RecentDoneCard({ view }: { view: HouseholdView }) {
  if (!view.completions.length) return null;
  return (
    <PanelCard title="Gerade geschafft" icon={<CheckRounded />}>
      <div className="fh-person-rows" role="list">
        {view.completions.slice(0, 5).map(entry => (
          <PersonRow key={entry.id} person={entry.completedBy} title={entry.title} note={`${entry.completedBy.name} · ${relativeMoment(entry.completedAt)}`} />
        ))}
      </div>
    </PanelCard>
  );
}
