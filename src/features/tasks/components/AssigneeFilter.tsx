import { GroupRounded } from '@mui/icons-material';
import { Badge, Button, Stack } from '@mui/material';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import type { FamilyMember } from '../../family/types/familyMember';
import type { Task } from '../types/task';
import { localDate } from '../utils/taskDates';
import { taskIsDueToday } from '../utils/taskPresentation';

interface AssigneeFilterProps { members: FamilyMember[]; tasks: Task[]; value: string; currentUserId?: string | null; onChange: (value: string) => void; }

export function AssigneeFilter({ members, tasks, value, currentUserId, onChange }: AssigneeFilterProps) {
  const date = localDate();
  const counted = (task: Task) => task.status === 'OPEN' && !task.routinePeriod && taskIsDueToday(task, date);
  const countFor = (id: string) => tasks.filter(task => counted(task) && task.assignedMember?.id === id).length;
  const options: { id: string; label: string; count: number; member?: FamilyMember }[] = [{ id: '', label: 'Alle', count: tasks.filter(counted).length }, ...members.filter(member => member.isActive).map(member => ({ id: member.id, label: member.name, count: countFor(member.id), member }))];
  const focusOption = (index: number) => {
    const next = options[(index + options.length) % options.length];
    onChange(next.id);
    document.getElementById(`task-filter-${next.id || 'all'}`)?.focus();
  };
  return (
    <Stack className="fh-tasks-filter" direction="row" gap={1} role="radiogroup" aria-label="Aufgaben nach Person filtern">
      {options.map((option, index) => (
        <Badge key={option.id || 'all'} badgeContent={option.count} max={99} className={value === option.id ? 'is-selected' : ''}>
          <Button id={`task-filter-${option.id || 'all'}`} className="fh-tasks-filter-chip" role="radio" aria-checked={value === option.id} tabIndex={value === option.id ? 0 : -1} onClick={() => onChange(option.id)} onKeyDown={event => { if (event.key === 'ArrowRight' || event.key === 'ArrowDown') { event.preventDefault(); focusOption(index + 1); } if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') { event.preventDefault(); focusOption(index - 1); } }} startIcon={option.member ? <MemberAvatar name={option.member.name} color={option.member.color} /> : <GroupRounded />}>
            {option.label}{option.id && option.id === currentUserId ? ' (ich)' : ''}
          </Button>
        </Badge>
      ))}
    </Stack>
  );
}
