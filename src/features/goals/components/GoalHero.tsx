import { CheckRounded, EditRounded } from '@mui/icons-material';
import { Box, Button, ButtonBase, IconButton } from '@mui/material';
import { paletteAccent } from '../../../theme/paletteAccent';
import type { FamilyGoal } from '../types/familyGoal';
import { dueLabel, stepsLabel } from '../utils/goalLabels';
import { GoalTrail } from './GoalTrail';
import { StepsIcon } from './StepsIcon';

interface GoalHeroProps {
  goal: FamilyGoal;
  walker: { name: string; color?: string | null } | null;
  celebrate: boolean;
  canManage: boolean;
  onStep: () => void;
  onOpen: () => void;
  onEdit: () => void;
  onContinue: () => void;
}

/** Das nächste Ziel groß: Weg oben, Titel, Stand und Knopf unten. */
export function GoalHero({ goal, walker, celebrate, canManage, onStep, onOpen, onEdit, onContinue }: GoalHeroProps) {
  const left = goal.targetValue - goal.currentValue;
  const text = celebrate
    ? 'Alle zusammen haben es geschafft. Zeit zum Feiern!'
    : goal.currentValue === 0 ? 'Der erste Schritt wartet auf euch.' : goal.description;
  return (
    <Box className="fh-glass fh-goal-hero" component="section" aria-label={goal.title} style={paletteAccent(goal.color).css}>
      <GoalTrail goal={goal} walker={walker} celebrate={celebrate} />
      <div className="fh-goal-foot-bar">
        <ButtonBase className="fh-goal-title" disabled={celebrate} aria-label={`${goal.title} ansehen`} onClick={onOpen}>
          <small>{celebrate ? 'Gemeinsam geschafft' : dueLabel(goal, 'Unser Ziel', 'Unser Ziel bis')}</small>
          <strong>{goal.title}</strong>
          {text && <span>{text}</span>}
        </ButtonBase>
        <p className="fh-goal-count"><strong>{goal.currentValue}<small>/{goal.targetValue}</small></strong>{celebrate ? 'Schritte' : left > 0 ? `noch ${stepsLabel(left)}` : 'geschafft'}</p>
        <div className="fh-goal-actions">
          {celebrate
            ? <Button variant="contained" startIcon={<CheckRounded />} onClick={onContinue}>Weiter</Button>
            : <Button variant="contained" startIcon={<StepsIcon />} disabled={left <= 0} onClick={onStep}>Schritt geschafft</Button>}
          {canManage && !celebrate && <IconButton className="fh-only-wide" aria-label="Ziel bearbeiten" onClick={onEdit}><EditRounded /></IconButton>}
        </div>
      </div>
    </Box>
  );
}
