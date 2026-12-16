import { FlagRounded } from '@mui/icons-material';
import { WidgetCard } from '../../../../components/molecules/WidgetCard';
import { GoalPeek } from '../../../goals/components/GoalPeek';
import { useFamilyGoals } from '../../../goals/hooks/useFamilyGoals';

export function GoalWidget() {
  const goals = useFamilyGoals();
  return (
    <WidgetCard title="Familienziel" icon={<FlagRounded />} link={{ to: '/goals', label: 'Ziele' }} query={goals}>
      <GoalPeek board={goals.data} />
    </WidgetCard>
  );
}
