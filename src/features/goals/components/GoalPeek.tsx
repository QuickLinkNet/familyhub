import { Box, Typography } from '@mui/material';
import { AvatarStack } from '../../../components/atoms/AvatarStack';
import { MeterBar } from '../../../components/atoms/MeterBar';
import type { FamilyGoalBoard } from '../types/familyGoal';

/** Aktuelles Familienziel in Kurzform, für Übersicht und Wand. */
export function GoalPeek({ board }: { board?: FamilyGoalBoard }) {
  const goal = board?.activeGoals[0];
  if (!goal) return <Typography className="fh-widget-empty">Noch kein gemeinsames Ziel. Was ist euer nächstes Abenteuer?</Typography>;
  const people = [...new Map((board?.activity ?? []).filter(entry => entry.goalId === goal.id).map(entry => [entry.member.id, entry.member])).values()];
  return (
    <>
      <Typography className="fh-goal-percent"><strong>{Math.min(100, Math.round((goal.currentValue / goal.targetValue) * 100))}%</strong> {goal.icon} {goal.title}</Typography>
      <MeterBar value={goal.currentValue} max={goal.targetValue} label={`${goal.title}: Fortschritt`} />
      <Box className="fh-goal-foot"><AvatarStack people={people} size={30} max={4} /><span>{goal.currentValue.toLocaleString('de-DE')} von {goal.targetValue.toLocaleString('de-DE')} geschafft</span></Box>
    </>
  );
}
