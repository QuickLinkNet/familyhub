import { AddRounded, ExpandMoreRounded } from '@mui/icons-material';
import { ButtonBase } from '@mui/material';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { familyRoleLabels } from '../../family/constants/familyOptions';
import type { SetupDraft } from '../hooks/useSetupDraft';
import type { MemberDraft } from '../types/setupDraft';

const isWrong = (draft: SetupDraft, member: MemberDraft) => Object.values(draft.errorsOf(member)).some(Boolean);

const spokenName = (draft: SetupDraft, member: MemberDraft) => {
  const name = member.name.trim() || 'Person ohne Namen';
  return isWrong(draft, member) ? `${name}, Angaben fehlen` : `${name} bearbeiten`;
};

/** Handy: alle als Kugeln, die gewählte mit Ring. */
export function MemberStrip({ draft }: { draft: SetupDraft }) {
  return (
    <div className="fh-setup-strip">
      {draft.members.map(member => (
        <ButtonBase key={member.id} className={isWrong(draft, member) ? 'is-wrong' : undefined} aria-label={spokenName(draft, member)} aria-current={member === draft.open || undefined} onClick={() => draft.openMember(member.id)}>
          <MemberAvatar name={member.name.trim()} color={member.color} />
        </ButtonBase>
      ))}
      {!draft.isFull && <ButtonBase className="is-add" aria-label="Noch jemand" onClick={draft.add}><AddRounded /></ButtonBase>}
    </div>
  );
}

/** Tablet und Desktop: eine zugeklappte Person. */
export function MemberRow({ draft, member }: { draft: SetupDraft; member: MemberDraft }) {
  const wrong = isWrong(draft, member);
  const detail = member.role === 'CHILD' ? `Kind · ${member.secret ? 'mit' : 'ohne'} PIN` : familyRoleLabels[member.role];
  return (
    <ButtonBase className="fh-setup-row" aria-label={spokenName(draft, member)} onClick={() => draft.openMember(member.id)}>
      <MemberAvatar name={member.name.trim()} color={member.color} />
      <strong>{member.name.trim() || 'Ohne Namen'}</strong>
      <small className={wrong ? 'is-wrong' : undefined}>{wrong ? 'Angaben fehlen' : detail}</small>
      <ExpandMoreRounded />
    </ButtonBase>
  );
}
