import { DeleteOutlineRounded, EditRounded } from '@mui/icons-material';
import { Button, IconButton, Typography } from '@mui/material';
import { PersonRow } from '../../../components/molecules/PersonRow';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { paletteAccent } from '../../../theme/paletteAccent';
import { relativeMoment } from '../../../utils/dates';
import type { FamilyGoal, GoalActivity } from '../types/familyGoal';
import { dueLabel, stepsLabel } from '../utils/goalLabels';
import { GoalWave } from './GoalWave';
import { StepsIcon } from './StepsIcon';

interface GoalDetailProps {
  goal: FamilyGoal;
  entries: GoalActivity[];
  canManage: boolean;
  onClose: () => void;
  onStep: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function GoalDetail({ goal, entries, canManage, onClose, onStep, onEdit, onDelete }: GoalDetailProps) {
  const left = goal.targetValue - goal.currentValue;
  return (
    <ResponsiveDialog
      open
      width={480}
      symbol={goal}
      title={goal.title}
      onClose={onClose}
      actions={<>
        {canManage && <IconButton aria-label="Ziel bearbeiten" onClick={onEdit}><EditRounded /></IconButton>}
        {canManage && <IconButton color="error" aria-label="Ziel löschen" onClick={onDelete}><DeleteOutlineRounded /></IconButton>}
        <Button variant="contained" startIcon={<StepsIcon />} disabled={left <= 0} onClick={onStep}>Schritt geschafft</Button>
      </>}
    >
      <Typography color="text.secondary" textAlign="center">{dueLabel(goal, 'ohne Termin')} · noch {stepsLabel(left)}</Typography>
      {goal.description && <Typography textAlign="center">{goal.description}</Typography>}
      <div style={paletteAccent(goal.color).css}><GoalWave goal={goal} /></div>
      {entries.length > 0 && (
        <div className="fh-person-rows" role="list">
          {entries.slice(0, 3).map(entry => <PersonRow key={entry.id} person={entry.member} title={entry.member.name} note={relativeMoment(entry.createdAt)} end={`+${entry.amount}`} />)}
        </div>
      )}
    </ResponsiveDialog>
  );
}
