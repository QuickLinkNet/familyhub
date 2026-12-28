import { useState, type ReactNode } from 'react';
import { CheckRounded, LoginRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { DoorTitle } from '../../../components/atoms/DoorTitle';
import { useDoorPassage } from '../../auth/components/DoorPassage';
import { usePhone } from '../../auth/hooks/usePasskeys';
import { useBrowserNotifications } from '../../reminders/hooks/useBrowserNotifications';
import { useReminders } from '../../reminders/hooks/useReminders';
import { usePwaInstallation } from '../../wall/hooks/usePwaInstallation';
import type { InvitationPreview } from '../types/companion';
import { isAppleMobile } from '../../../utils/deviceLabel';
import { KeyPicture } from './KeyPicture';

interface TaskProps {
  number: number;
  title: string;
  note: string;
  done: boolean;
  children?: ReactNode;
}

function Task({ number, title, note, done, children }: TaskProps) {
  return (
    <li>
      <i className={done ? 'is-done' : undefined} aria-hidden="true">{done ? <CheckRounded /> : number}</i>
      <p><strong>{title}</strong><small>{note}</small></p>
      {done ? <em>Fertig</em> : children}
    </li>
  );
}

/** „Du bist drin!“ mit zwei freiwilligen Schritten. */
export function JoinDone({ profile }: { profile: InvitationPreview['profile'] }) {
  const navigate = useNavigate();
  const phone = usePhone();
  const { pass } = useDoorPassage();
  const pwa = usePwaInstallation();
  const reminders = useReminders();
  const { status, error, enable } = useBrowserNotifications(reminders.data);
  const [busy, setBusy] = useState(false);
  const needsApp = isAppleMobile() && !pwa.installed;
  const blocked = status.permission === 'denied';
  const canEnable = status.supported && !blocked && !needsApp;

  const reminderNote = needsApp ? 'Auf dem iPhone geht das erst in der App vom Home-Bildschirm.'
    : !status.supported ? 'Dieser Browser kann keine Erinnerungen zeigen.'
    : blocked ? 'Im Browser gesperrt. Du kannst sie in den Einstellungen des Browsers erlauben.'
    : error ?? (status.enabled ? 'Sind auf diesem Gerät eingeschaltet' : 'Termine nicht verpassen');
  const enter = () => {
    if (phone) pass(profile.name);
    navigate('/', { replace: true });
  };
  const turnOn = async () => {
    setBusy(true);
    await enable();
    setBusy(false);
  };
  return (
    <>
      <KeyPicture person={profile} />
      <DoorTitle accent="drin!" focus>Du bist</DoorTitle>
      <p className="fh-door-lead">Dieses Gerät gehört jetzt zu {profile.name}. Zwei Dinge noch, wenn du magst.</p>
      <ul className="fh-door-list is-tasks">
        <Task number={1} title="Als App öffnen" note={pwa.installed ? 'Liegt auf dem Startbildschirm' : pwa.canInstall ? 'Ein Tippen, und FamilyHub liegt auf dem Startbildschirm' : pwa.hint} done={pwa.installed}>
          {pwa.canInstall && <Button className="fh-door-quiet" onClick={() => void pwa.install()}>Installieren</Button>}
        </Task>
        <Task number={2} title="Erinnerungen" note={reminderNote} done={status.enabled}>
          {canEnable && <Button className="fh-door-quiet" disabled={busy || status.loading} onClick={() => void turnOn()}>{busy ? 'Moment …' : 'Einschalten'}</Button>}
        </Task>
      </ul>
      <Button className="fh-door-cta" variant="contained" startIcon={<LoginRounded />} onClick={enter}>FamilyHub öffnen</Button>
    </>
  );
}
