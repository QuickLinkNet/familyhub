import { FlagRounded, HistoryRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useState } from 'react';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { PanelCard } from '../../../components/molecules/PanelCard';
import { PersonRow } from '../../../components/molecules/PersonRow';
import { resolveMemberColor } from '../../../theme/memberPalette';
import { paletteAccent } from '../../../theme/paletteAccent';
import { formatDay, relativeMoment } from '../../../utils/dates';
import type { GoalsView } from '../hooks/useGoalsView';
import { stepsLabel } from '../utils/goalLabels';
import { StepsIcon } from './StepsIcon';

/** Schritte der letzten sieben Tage, je Person eine Säule, ohne Rangfolge. */
export function WeekStepsCard({ view }: { view: GoalsView }) {
  const most = Math.max(1, ...view.weekByMember.map(entry => entry.steps));
  return (
    <PanelCard title="Diese Woche" icon={<StepsIcon />}>
      <p className="fh-week-total"><strong>{view.weekTotal}</strong> Schritte, alle zusammen</p>
      <div className="fh-week-bars" role="list">
        {view.weekByMember.map(({ member, steps }) => (
          <div key={member.id} role="listitem" aria-label={`${member.name}: ${stepsLabel(steps)}`} style={paletteAccent(resolveMemberColor(member)).css}>
            <span><b style={{ height: `${Math.max(38, (steps / most) * 100)}%` }}>{steps}</b></span>
            <MemberAvatar name={member.name} color={member.color} aria-hidden="true" />
          </div>
        ))}
      </div>
    </PanelCard>
  );
}

export function GoalActivityCard({ view }: { view: GoalsView }) {
  if (!view.activity.length) return null;
  return (
    <PanelCard title="Zuletzt" icon={<HistoryRounded />}>
      <div className="fh-person-rows" role="list">
        {view.activity.slice(0, 5).map(entry => (
          <PersonRow key={entry.id} person={entry.member} title={entry.goalTitle} note={`${entry.member.name} · ${relativeMoment(entry.createdAt)}`} end={`+${entry.amount}`} />
        ))}
      </div>
    </PanelCard>
  );
}

export function GoalMedalsCard({ view }: { view: GoalsView }) {
  const [all, setAll] = useState(false);
  if (!view.completed.length) return null;
  const more = view.completed.length > 3 && <Button size="small" aria-expanded={all} onClick={() => setAll(!all)}>{all ? 'Weniger' : 'Alle ansehen'}</Button>;
  return (
    <PanelCard title="Schon geschafft" icon={<FlagRounded />} action={more}>
      <ul className="fh-medals">
        {view.completed.slice(0, all ? undefined : 3).map(goal => (
          <li key={goal.id}><span aria-hidden="true">{goal.icon}</span><strong>{goal.title}</strong>{goal.completedAt && <small>{formatDay(new Date(goal.completedAt), { month: 'short' }).replace('.', '')}</small>}</li>
        ))}
      </ul>
    </PanelCard>
  );
}
