import { PanelCard } from '../../../components/molecules/PanelCard';
import { GoalPeek } from '../../goals/components/GoalPeek';
import { useFamilyGoals } from '../../goals/hooks/useFamilyGoals';

/** Das gemeinsame Ziel mit Fortschritt, nur ansehen. */
export function FamilyGoalCard() {
  const goals = useFamilyGoals();
  if (!goals.data?.activeGoals.length) return null;
  return (
    <div className="fh-kid-goal">
      <PanelCard title="Unser Familienziel" icon={<span aria-hidden="true">🌳</span>}>
        <GoalPeek board={goals.data} />
      </PanelCard>
    </div>
  );
}
