import { AddRounded, SmartphoneRounded } from '@mui/icons-material';
import { Box, Button, Skeleton, useMediaQuery, useTheme } from '@mui/material';
import { useState } from 'react';
import { DeferredToast } from '../../../components/molecules/DeferredToast';
import { PageHeading } from '../../../components/molecules/PageHeading';
import { LoadErrorPanel } from '../../../components/molecules/StatePanel';
import { useUndoable } from '../../../components/molecules/useUndoable';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { useCreateParam } from '../../../hooks/useCreateParam';
import { useHotkey } from '../../../hooks/useHotkey';
import { ConnectPhoneDialog } from '../../companion/components/ConnectPhoneDialog';
import { DeviceList } from '../../companion/components/DeviceList';
import { KidAddressDialog } from '../../companion/components/KidAddressDialog';
import { GameProgressDialog } from '../../games/progress/GameProgressDialog';
import { BirthdayList } from '../components/BirthdayList';
import { FamilyPortrait } from '../components/FamilyPortrait';
import { MemberForm } from '../components/MemberForm';
import { MemberPanel } from '../components/MemberPanel';
import { RemoveMemberDialog } from '../components/RemoveMemberDialog';
import { familyRoleTitles } from '../constants/familyOptions';
import { useUpdateFamilyMember } from '../hooks/useFamilyMembers';
import { useFamilyView } from '../hooks/useFamilyView';
import type { FamilyMember } from '../types/familyMember';
import { birthdayDistance } from '../utils/birthdays';

type OpenDialog = { kind: 'form' | 'connect'; member: FamilyMember | null } | { kind: 'remove' | 'games' | 'address'; member: FamilyMember };

export function FamilyPage() {
  const update = useUpdateFamilyMember();
  const pausing = useUndoable<FamilyMember>({
    commit: member => update.mutateAsync({ id: member.id, input: { isActive: false } }),
    failure: 'Das Profil konnte nicht pausiert werden.',
  });
  const view = useFamilyView(pausing.marked);
  const breakpoints = useTheme().breakpoints;
  const mobile = useMediaQuery(breakpoints.down('sm'));
  const wide = useMediaQuery('(min-width: 1600px)');
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const ready = !view.isLoading && !view.isError;
  const filled = ready && view.members.length > 0;
  const close = () => setDialog(null);
  const create = () => { if (view.isAdult) setDialog({ kind: 'form', member: null }); };
  const connect = () => setDialog({ kind: 'connect', member: null });
  useHotkey('n', create, ready && !dialog);
  useCreateParam(ready, create);

  const pause = (member: FamilyMember) => { close(); pausing.request(member); };
  const count = `Familie${filled ? ` · ${view.members.length} ${view.members.length === 1 ? 'Person' : 'Personen'}` : ''}`;
  const soon = view.soon && ` · ${view.soon.member.name} hat ${birthdayDistance(view.soon.days)} Geburtstag`;
  const { selected, chosen } = view;
  const panel = (member: FamilyMember) => (
    <MemberPanel view={view} member={member} onEdit={() => setDialog({ kind: 'form', member })} onConnect={() => setDialog({ kind: 'connect', member })} onGames={() => setDialog({ kind: 'games', member })} onWithoutPin={() => setDialog({ kind: 'address', member })} />
  );
  const protectsSelf = dialog?.kind === 'form' && dialog.member?.id === view.user?.id;

  return (
    <Box className="fh-family">
      <PageHeading
        eyebrow={<>{count}{filled && soon}</>}
        eyebrowMobile={count}
        title="Das sind"
        accent="wir."
        menuActions={filled && view.isAdult ? [{ label: 'Handy verbinden', Icon: SmartphoneRounded, action: connect }] : undefined}
        actions={ready && view.isAdult && <>
          {filled && <Button className="fh-only-wide" variant="outlined" startIcon={<SmartphoneRounded />} onClick={connect}>Handy verbinden</Button>}
          <Button className="fh-compact-action" variant="contained" aria-label="Neue Person" startIcon={<AddRounded />} onClick={create}><span>Neue Person</span></Button>
        </>}
      />
      {view.isError && <LoadErrorPanel description="Die Familie konnte nicht geladen werden." onRetry={() => void view.refetch()} />}
      {view.isLoading && (
        <Box className="fh-family-layout" aria-label="Familie wird geladen">
          <div className="fh-family-main"><Skeleton variant="rounded" className="fh-portrait-skeleton" /></div>
          <div className="fh-family-side"><Skeleton variant="rounded" height={320} /><Skeleton variant="rounded" height={300} /></div>
        </Box>
      )}
      {ready && !filled && (
        <div className="fh-family-empty">
          <FamilyPortrait view={view} marked={null} />
          <h2>Wer gehört zu euch?</h2>
          <p>Jede Person bekommt eine eigene Farbe für Kalender, Aufgaben und Geburtstage.</p>
          {view.isAdult && <Button variant="contained" startIcon={<AddRounded />} onClick={create}>Erste Person hinzufügen</Button>}
        </div>
      )}
      {filled && (
        <Box className={`fh-family-layout${view.isAdmin ? '' : ' is-without-devices'}`}>
          <div className="fh-family-main">
            <FamilyPortrait view={view} marked={mobile ? chosen : selected} />
            {view.isAdmin && <DeviceList limit={mobile ? 3 : wide ? 6 : 4} />}
          </div>
          <div className="fh-family-side">
            {!mobile && selected && <section className="fh-glass" aria-label={selected.name}>{panel(selected)}</section>}
            <BirthdayList birthdays={view.birthdays} limit={mobile ? 3 : 6} />
          </div>
        </Box>
      )}
      {mobile && chosen && !dialog && <ResponsiveDialog open eyebrow={familyRoleTitles[chosen.role]} title={chosen.name} onClose={() => view.select(null)}>{panel(chosen)}</ResponsiveDialog>}
      {dialog?.kind === 'form' && (
        <MemberForm
          members={view.members}
          member={dialog.member}
          onClose={close}
          onSaved={view.select}
          onPause={protectsSelf ? undefined : pause}
          onRemove={protectsSelf ? undefined : member => setDialog({ kind: 'remove', member })}
        />
      )}
      {dialog?.kind === 'connect' && <ConnectPhoneDialog members={view.members.filter(view.mayManage)} member={dialog.member ?? undefined} defaultId={view.user?.id} onClose={close} />}
      {dialog?.kind === 'address' && <KidAddressDialog member={dialog.member} onClose={close} />}
      {dialog?.kind === 'games' && <GameProgressDialog member={dialog.member} onClose={close} />}
      {dialog?.kind === 'remove' && <RemoveMemberDialog member={dialog.member} onClose={close} onRemoved={() => { close(); view.select(null); }} onPause={() => pause(dialog.member)} />}
      <DeferredToast deferred={pausing} message={pausing.pending && <><strong>{pausing.pending.name}</strong> ist pausiert</>} />
    </Box>
  );
}
