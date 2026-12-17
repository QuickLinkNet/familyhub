import { KeyOutlined, VerifiedOutlined } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ConfirmDialog } from '../../../components/organisms/ConfirmDialog';
import { useAuthorizeGoogle, useDisconnectGoogle, useVerifyGoogle } from '../hooks/useGoogleCalendar';
import type { FieldPanelProps } from '../types/field';
import type { GoogleCalendarConnection, GoogleVerification } from '../types/googleCalendar';
import { latestSync } from '../utils/fieldStatus';
import { ago } from '../utils/timeText';
import { AdminPanel, PanelPart } from './AdminPanel';
import { GoogleCalendarRow } from './GoogleCalendarRow';
import { GoogleSetupWizard } from './GoogleSetupWizard';
import { TickList } from './TickList';

const verified = ({ ready, synchronizedCalendars: count, errors }: GoogleVerification) => {
  if (ready) return `Alles in Ordnung, ${count} Kalender geprüft.`;
  if (errors.length > 0) return `${errors.length} Kalender ${errors.length === 1 ? 'antwortet' : 'antworten'} nicht.`;
  return 'Die Verbindung steht, aber kein Kalender ist an, in den FamilyHub schreiben darf.';
};

export function GooglePanel({ field, data, now, run }: FieldPanelProps<GoogleCalendarConnection>) {
  const [dialog, setDialog] = useState<'setup' | 'disconnect' | null>(null);
  const authorize = useAuthorizeGoogle();
  const verify = useVerifyGoogle();
  const disconnect = useDisconnectGoogle();
  const active = data.calendars.filter(calendar => calendar.isActive);
  const latest = latestSync(active);
  const login = () => run(async () => window.location.assign((await authorize.mutateAsync()).authorizationUrl), { failure: 'Google ließ sich nicht öffnen.' });
  const actions = data.connected
    ? <Button variant="contained" startIcon={<VerifiedOutlined />} disabled={verify.isPending} onClick={() => void run(() => verify.mutateAsync(), { success: verified, failure: 'Die Verbindung ließ sich nicht prüfen.' })}>{verify.isPending ? 'Prüft …' : 'Verbindung prüfen'}</Button>
    : data.configured
      ? <Button variant="contained" disabled={authorize.isPending} onClick={() => void login()}>{authorize.isPending ? 'Öffnet Google …' : 'Mit Google anmelden'}</Button>
      : <Button variant="contained" onClick={() => setDialog('setup')}>Einrichten</Button>;
  const credentials = <Button variant="outlined" startIcon={<KeyOutlined />} onClick={() => setDialog('setup')}>Zugangsdaten</Button>;

  return (
    <>
      <AdminPanel
        field={field}
        sentence={data.connected ? 'Termine laufen in beide Richtungen.' : data.configured ? 'Die Zugangsdaten sind da. Es fehlt nur noch die Anmeldung.' : 'Termine in FamilyHub eintragen, und sie stehen sofort auch bei Google.'}
        actions={actions}
        side={data.connected ? <>
          <PanelPart title="Verbindung" />
          <TickList items={[
            { text: data.accountLabel ? `Angemeldet als ${data.accountLabel}` : 'Bei Google angemeldet' },
            { text: active.length === 0 ? 'Kein Kalender an' : `${active.length} Kalender an, ${active.filter(calendar => calendar.writable).length} davon beschreibbar`, state: active.length === 0 ? 'warn' : 'done' },
            ...(latest ? [{ text: `Zuletzt abgeglichen ${ago(latest, now)}` }] : []),
          ]} />
          <div className="fh-button-pair">{credentials}<Button color="error" onClick={() => setDialog('disconnect')}>Trennen</Button></div>
        </> : <>
          <PanelPart title="Zu kompliziert?" text="Über „Kalender-Links“ geht es schneller. Dann könnt ihr Termine aber nur lesen." />
          <Button fullWidth variant="outlined" component={Link} to="/admin?feld=links">Zu den Kalender-Links</Button>
          {data.configured && <div className="fh-button-row">{credentials}</div>}
        </>}
      >
        {data.connected ? <>
          <PanelPart title="Am Familienboard" />
          {data.calendars.length > 0
            ? <ul className="fh-source-rows">{data.calendars.map(source => <GoogleCalendarRow key={source.id} source={source} now={now} run={run} />)}</ul>
            : <p className="fh-panel-note">Google hat keine Kalender geliefert.</p>}
        </> : <>
          <PanelPart title="So geht es" text="Einmalig, etwa eine Viertelstunde am Computer." />
          <TickList items={['Bei Google ein Projekt anlegen', 'Zugangsdaten hier eintragen', 'Anmelden und Kalender wählen'].map((text, index) => ({ text, state: data.configured && index < 2 ? 'done' : 'open' }))} />
        </>}
      </AdminPanel>
      {dialog === 'setup' && <GoogleSetupWizard callbackUrl={data.callbackUrl} startAtEnd={data.configured} onClose={() => setDialog(null)} onSaved={() => setDialog(null)} />}
      {dialog === 'disconnect' && (
        <ConfirmDialog
          eyebrow="Google Kalender"
          title="Verbindung trennen?"
          text="Die Termine bei Google bleiben. In FamilyHub sind sie danach nicht mehr zu sehen."
          confirmLabel={disconnect.isPending ? 'Trennt …' : 'Trennen'}
          pending={disconnect.isPending}
          onClose={() => setDialog(null)}
          onConfirm={() => void run(() => disconnect.mutateAsync(), { success: 'Google ist getrennt.', failure: 'Die Verbindung ließ sich nicht trennen.' }).then(() => setDialog(null))}
        />
      )}
    </>
  );
}
