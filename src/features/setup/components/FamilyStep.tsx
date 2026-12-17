import { AddRounded } from '@mui/icons-material';
import { ButtonBase, useMediaQuery } from '@mui/material';
import { DoorTitle } from '../../../components/atoms/DoorTitle';
import type { SetupDraft } from '../hooks/useSetupDraft';
import { MemberRow, MemberStrip } from './MemberStrip';
import { SetupMemberForm } from './SetupMemberForm';

/** Schritt 2: Immer nur eine Person ist offen. */
export function FamilyStep({ draft }: { draft: SetupDraft }) {
  const mobile = useMediaQuery('(max-width: 600px)', { noSsr: true });
  const full = draft.isFull && <p className="fh-setup-full">Das Haus ist voll.</p>;
  return (
    <>
      <DoorTitle accent="wohnt hier?" focus>Wer</DoorTitle>
      {mobile ? (
        <>
          <MemberStrip draft={draft} />
          <SetupMemberForm key={draft.open.id} draft={draft} member={draft.open} />
          {full}
        </>
      ) : (
        <>
          <p className="fh-door-lead">Jede Person bekommt ein Fenster in ihrer Farbe. Bis zu 12 passen ins Haus.</p>
          <div className="fh-setup-members">
            {draft.members.map(member => (member === draft.open ? <SetupMemberForm key={member.id} draft={draft} member={member} /> : <MemberRow key={member.id} draft={draft} member={member} />))}
            {full || <ButtonBase className="fh-setup-add" onClick={draft.add}><AddRounded />Noch jemand</ButtonBase>}
          </div>
        </>
      )}
    </>
  );
}
