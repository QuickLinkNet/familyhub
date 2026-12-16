import { Box, Button, ButtonBase } from '@mui/material';
import { AvatarStack } from '../../../components/atoms/AvatarStack';
import { paletteAccent } from '../../../theme/paletteAccent';
import type { FamilyGoal } from '../types/familyGoal';
import { dueLabel } from '../utils/goalLabels';
import { GoalWave } from './GoalWave';
import { StepsIcon } from './StepsIcon';

interface GoalCardProps {
  goal: FamilyGoal;
  people: { id: string; name: string; color: string }[];
  onOpen: () => void;
  onStep: () => void;
}

/** Weiteres Ziel. Die Karte öffnet das Detail, „+1“ trägt direkt einen Schritt ein. */
export function GoalCard({ goal, people, onOpen, onStep }: GoalCardProps) {
  return (
    <Box className="fh-glass fh-goal-card" component="article" style={paletteAccent(goal.color).css}>
      <ButtonBase className="fh-goal-card-head" onClick={onOpen}>
        <i aria-hidden="true">{goal.icon}</i>
        <span><strong>{goal.title}</strong><small>{dueLabel(goal, 'ohne Termin')}</small></span>
      </ButtonBase>
      <GoalWave goal={goal} />
      <p><strong>{goal.currentValue}</strong> von {goal.targetValue}</p>
      <AvatarStack people={people} size={26} max={3} />
      <Button variant="outlined" aria-label={`Einen Schritt bei ${goal.title} eintragen`} disabled={goal.currentValue >= goal.targetValue} startIcon={<StepsIcon />} onClick={onStep}>+1</Button>
    </Box>
  );
}
