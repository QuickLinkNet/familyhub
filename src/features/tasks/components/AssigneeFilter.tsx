import { GroupRounded } from '@mui/icons-material';
import { Badge, Button, Stack } from '@mui/material';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import type { FamilyMember } from '../../family/types/familyMember';
import type { Task } from '../types/task';

interface AssigneeFilterProps { members: FamilyMember[]; tasks: Task[]; value: string; currentUserId?: string | null; onChange: (value: string) => void; }

export function AssigneeFilter({ members, tasks, value, currentUserId, onChange }: AssigneeFilterProps) {
  const countFor = (id: string) => tasks.filter(task => task.status === 'OPEN' && task.assignedMember?.id === id).length;
  const options: { id: string; label: string; count: number; member?: FamilyMember }[] = [{ id: '', label: 'Alle', count: tasks.filter(task => task.status === 'OPEN').length }, ...members.filter(member => member.isActive).map(member => ({ id: member.id, label: member.name, count: countFor(member.id), member }))];
  return (
    <Stack className="fh-tasks-filter" direction="row" gap={1} role="radiogroup" aria-label="Aufgaben nach Person filtern">
      {options.map(option => (
        <Badge key={option.id || 'all'} badgeContent={option.count} max={99} className={value === option.id ? 'is-selected' : ''}>
          <Button className="fh-tasks-filter-chip" role="radio" aria-checked={value === option.id} onClick={() => onChange(option.id)} startIcon={option.member ? <MemberAvatar name={option.member.name} color={option.member.color} /> : <GroupRounded />}>
            {option.label}{option.id && option.id === currentUserId ? ' (ich)' : ''}
          </Button>
        </Badge>
      ))}
    </Stack>
  );
}
