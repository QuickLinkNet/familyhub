import { CheckRounded } from '@mui/icons-material';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import type { FamilyMember } from '../../family/types/familyMember';
import type { MealPoll } from '../types/poll';

/** Wer schon fertig ist, trägt einen Haken. Wer was mag, bleibt geheim. */
export function VoterRow({ poll, members }: { poll: MealPoll; members: FamilyMember[] }) {
  return (
    <ul className="fh-voters" aria-label="Wer ist schon fertig?">
      {members.map(member => {
        const done = (poll.swiped.find(entry => entry.memberId === member.id)?.count ?? 0) >= poll.cards.length;
        return (
          <li key={member.id} aria-label={`${member.name}: ${done ? 'fertig' : 'wischt noch'}`}>
            <span className={done ? 'is-done' : undefined}><MemberAvatar name={member.name} color={member.color} />{done && <i><CheckRounded /></i>}</span>
            {member.name}
          </li>
        );
      })}
    </ul>
  );
}
