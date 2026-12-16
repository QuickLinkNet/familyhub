import { FamilyRestroomRounded } from '@mui/icons-material';
import { MemberAvatar } from '../../../../components/atoms/MemberAvatar';
import { WidgetCard } from '../../../../components/molecules/WidgetCard';
import type { FamilyMember } from '../../../family/types/familyMember';

const roles: Record<FamilyMember['role'], string> = { ADMIN: 'Elternteil · Admin', PARENT: 'Elternteil', CHILD: 'Kind' };

export function FamilyWidget({ members }: { members: FamilyMember[] }) {
  return (
    <WidgetCard title="Familie" icon={<FamilyRestroomRounded />} link={{ to: '/family', label: 'Ansehen' }}>
      <div className="fh-family-grid">{members.map(member => <span key={member.id}><MemberAvatar name={member.name} color={member.color} /><span><strong>{member.name}</strong><small>{roles[member.role]}</small></span></span>)}</div>
    </WidgetCard>
  );
}
