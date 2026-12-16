import { PersonFilter } from '../../../components/molecules/PersonFilter';
import type { FamilyMember } from '../../family/types/familyMember';
import type { Task } from '../types/task';
import { localDate } from '../utils/taskDates';
import { taskIsDueToday } from '../utils/taskPresentation';

interface AssigneeFilterProps { members: FamilyMember[]; tasks: Task[]; value: string; currentUserId?: string | null; onChange: (value: string) => void; }

export function AssigneeFilter({ members, tasks, value, currentUserId, onChange }: AssigneeFilterProps) {
  const date = localDate();
  const counted = tasks.filter(task => task.status === 'OPEN' && !task.routinePeriod && taskIsDueToday(task, date));
  return (
    <PersonFilter
      label="Aufgaben nach Person filtern"
      people={members.filter(member => member.isActive)}
      value={value}
      currentUserId={currentUserId}
      countFor={id => (id ? counted.filter(task => task.assignedMember?.id === id) : counted).length}
      onChange={onChange}
    />
  );
}
