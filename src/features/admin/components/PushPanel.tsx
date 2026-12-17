import { AccessTimeRounded, ChevronRightRounded, HomeOutlined, LockOutlined, SmartphoneOutlined } from '@mui/icons-material';
import { Button } from '@mui/material';
import { Fragment } from 'react';
import { CopyField } from '../../../components/molecules/CopyField';
import { relativeMoment } from '../../../utils/dates';
import { useDispatchPush } from '../hooks/usePushAdministration';
import type { FieldPanelProps, LampState } from '../types/field';
import type { PushAdministration, PushDispatchResult } from '../types/push';
import { alarmStopped } from '../utils/fieldStatus';
import { ago, duration } from '../utils/timeText';
import { AdminPanel, PanelPart } from './AdminPanel';
import { StatusLamp } from './StatusLamp';

const messages = (count: number) => `${count} ${count === 1 ? 'Nachricht' : 'Nachrichten'}`;
const dispatched = ({ delivered, failed }: PushDispatchResult) => {
  if (failed > 0) return `${messages(failed)} ${failed === 1 ? 'kam' : 'kamen'} nicht an.`;
  return delivered > 0 ? `${messages(delivered)} verschickt.` : 'Gerade war nichts fällig.';
};

/** Die Adresse enthält ein Geheimnis. Gezeigt wird nur, wohin sie führt. */
const maskedAddress = (address: string) => `${address.split('/').slice(0, 3).join('/')}/…/dispatch?token=••••••`;

export function PushPanel({ field, data, now, run }: FieldPanelProps<PushAdministration>) {
  const dispatch = useDispatchPush();
  const stopped = alarmStopped(data, now);
  const failing = data.lastErrorAt !== null && Date.parse(data.lastErrorAt) > Date.parse(data.lastSuccessAt ?? '1970-01-01');
  const devices: [LampState, string] = data.active === 0 ? ['off', 'noch keins erlaubt']
    : failing ? ['warn', 'zuletzt gescheitert']
      : ['ok', data.lastSuccessAt ? `zuletzt ${relativeMoment(data.lastSuccessAt)}` : 'bereit'];
  const stations = [
    { title: 'Wecker', icon: AccessTimeRounded, state: !data.lastDispatchAt ? 'off' : stopped ? 'warn' : 'ok', note: data.lastDispatchAt ? `${stopped ? 'zuletzt ' : ''}${ago(data.lastDispatchAt, now)}` : 'fehlt noch' },
    { title: 'FamilyHub', icon: HomeOutlined, state: 'ok', note: 'sucht Fälliges' },
    { title: `${data.active} ${data.active === 1 ? 'Gerät' : 'Geräte'}`, icon: SmartphoneOutlined, state: devices[0], note: devices[1] },
  ] as const;
  const sentence = !data.lastDispatchAt ? 'Es fehlt noch der Wecker. Trage die Adresse einmal beim Hosting ein.'
    : stopped ? `Der Wecker hat seit ${duration(data.lastDispatchAt, now)} nicht geklingelt. Bitte beim Hosting nachsehen.`
      : data.active === 0 ? 'Noch kein Gerät will Nachrichten. Einschalten geht in den Einstellungen am Handy.'
        : 'Erinnerungen kommen an, auch wenn die App zu ist.';
  return (
    <AdminPanel
      field={field}
      sentence={sentence}
      actions={<Button variant="contained" disabled={dispatch.isPending} onClick={() => void run(() => dispatch.mutateAsync(), { success: dispatched, failure: 'Die Prüfung hat nicht geklappt.' })}>{dispatch.isPending ? 'Prüft …' : 'Jetzt prüfen'}</Button>}
      side={<>
        <PanelPart title="Wecker beim Hosting" text={`Diese Adresse dort alle ${data.recommendedIntervalMinutes === 5 ? 'fünf' : data.recommendedIntervalMinutes} Minuten aufrufen lassen.`} />
        <CopyField label="Geheime Adresse" value={data.schedulerUrl} masked={maskedAddress(data.schedulerUrl)} />
        <p className="fh-form-hint"><LockOutlined aria-hidden="true" /> Behandle die Adresse wie ein Passwort.</p>
      </>}
    >
      <PanelPart title="So läuft es" />
      <ol className="fh-stations">
        {stations.map((station, index) => (
          <Fragment key={index}>
            {index > 0 && <li className="is-arrow" aria-hidden="true"><ChevronRightRounded /></li>}
            <li><StatusLamp state={station.state} icon={station.icon} /><b>{station.title}</b><small className={station.state === 'warn' ? 'is-warn' : undefined}>{station.note}</small></li>
          </Fragment>
        ))}
      </ol>
    </AdminPanel>
  );
}
