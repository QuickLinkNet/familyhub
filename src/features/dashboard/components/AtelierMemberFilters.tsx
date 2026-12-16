import { Button, Stack } from '@mui/material';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import type { FamilyMember } from '../../family/types/familyMember';

interface AtelierMemberFiltersProps {
  members: FamilyMember[];
  selectedId: string | null;
  onChange: (id: string | null) => void;
}

export function AtelierMemberFilters({ members, selectedId, onChange }: AtelierMemberFiltersProps) {
  return <Stack className="fh-atelier-member-filters" direction="row" gap={1} role="group" aria-label="Familienmitglied filtern">
    <Button className="fh-atelier-member-filter" variant={selectedId === null ? 'contained' : 'outlined'} onClick={() => onChange(null)}>Alle</Button>
    {members.map(member => <Button
      className="fh-atelier-member-filter"
      key={member.id}
      variant={selectedId === member.id ? 'contained' : 'outlined'}
      onClick={() => onChange(member.id)}
      startIcon={<MemberAvatar name={member.name} color={member.color} sx={{ width: 30, height: 30, fontSize: 13 }} />}
    >{member.name.split(/\s+/)[0]}</Button>)}
  </Stack>;
}
