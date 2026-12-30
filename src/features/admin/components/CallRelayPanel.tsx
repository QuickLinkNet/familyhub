import { CloudOutlined, HomeOutlined, SmartphoneOutlined } from '@mui/icons-material';
import { Button, Link } from '@mui/material';
import { useState } from 'react';
import { MeterBar } from '../../../components/atoms/MeterBar';
import { ConfirmDialog } from '../../../components/organisms/ConfirmDialog';
import { useDisconnectCallRelay } from '../hooks/useCallRelay';
import type { CallRelayStatus } from '../types/callRelay';
import type { FieldPanelProps } from '../types/field';
import { AdminPanel, PanelPart } from './AdminPanel';
import { CallRelayDialog } from './CallRelayDialog';
import { Stations, type Station } from './Stations';

/** Vermittler für Anrufe aus einem anderen Netz. Zu Hause klappen sie auch ohne. */
export function CallRelayPanel({ field, data, run }: FieldPanelProps<CallRelayStatus>) {
  const [dialog, setDialog] = useState<'form' | 'remove' | null>(null);
  const disconnect = useDisconnectCallRelay();
  const { gigabytes, limit, isUsedUp } = data.usage;
  const sentence = !data.connected ? 'Anrufe klappen zu Hause im WLAN. Für unterwegs fehlt noch der Vermittler.'
    : data.refusedAt ? 'Cloudflare lehnt den Schlüssel ab. Lege dort einen neuen an und trage ihn hier ein.'
      : isUsedUp ? 'Die Freimenge ist erreicht. Bis wieder etwas frei wird, klappen Anrufe nur im WLAN.'
        : 'Anrufe klappen zu Hause und unterwegs.';
  const stations: Station[] = [
    { title: 'Zu Hause', icon: HomeOutlined, state: 'ok', note: 'im WLAN direkt' },
    { title: 'Cloudflare', icon: CloudOutlined, state: field.state, note: !data.connected ? 'fehlt noch' : data.refusedAt ? 'Schlüssel abgelehnt' : isUsedUp ? 'macht Pause' : 'verbindet' },
    { title: 'Unterwegs', icon: SmartphoneOutlined, state: data.connected && !data.refusedAt && !isUsedUp ? 'ok' : 'off', note: 'im Mobilfunknetz' },
  ];
  const remove = () => run(() => disconnect.mutateAsync(), { success: 'Getrennt. Anrufe klappen weiter im WLAN.', failure: 'Das hat nicht geklappt.' }).then(() => setDialog(null));
  return (
    <>
      <AdminPanel
        field={field}
        sentence={sentence}
        actions={<>
          {data.connected && <Button variant="outlined" onClick={() => setDialog('remove')}>Trennen</Button>}
          <Button variant="contained" onClick={() => setDialog('form')}>{data.connected ? 'Neuer Schlüssel' : 'Einrichten'}</Button>
        </>}
        side={<>
          <PanelPart title="Gut zu wissen" />
          <p className="fh-panel-note is-small">Cloudflare reicht Ton und Bild weiter, kann aber nicht hineinhören. Sichtbar sind dort nur Zeitpunkt, Datenmenge und Netzadressen.</p>
          <p className="fh-panel-note is-small">Laut Cloudflare sind 1.000 GB im Monat frei. Eine Stunde mit Bild braucht unterwegs etwa 1 GB, nur mit Ton viel weniger. Ein Gespräch über Cloudflare dauert höchstens vier Stunden. <Link href="https://developers.cloudflare.com/realtime/pricing/" target="_blank" rel="noreferrer">Preise ansehen</Link></p>
        </>}
      >
        <PanelPart title="So läuft es" />
        <Stations stations={stations} />
        {data.connected && <>
          <PanelPart title="Kostensperre" />
          <p className="fh-panel-note">Höchstens {gigabytes.toLocaleString('de-DE')} von {limit} GB in den letzten 31 Tagen.</p>
          <MeterBar value={gigabytes} max={limit} label="Verbrauch der Freimenge" />
          <p className="fh-panel-note is-small">FamilyHub rechnet immer mit dem höchsten möglichen Verbrauch und stoppt bei {limit} GB von selbst. Danach klappen Anrufe nur im WLAN, bis wieder etwas frei wird.</p>
        </>}
      </AdminPanel>
      {dialog === 'form' && <CallRelayDialog onClose={() => setDialog(null)} />}
      {dialog === 'remove' && <ConfirmDialog eyebrow="Anrufe" title="Vermittler trennen?" text="Unterwegs kommen Anrufe dann nicht mehr an. Im WLAN klappen sie weiter." confirmLabel={disconnect.isPending ? 'Trennt …' : 'Trennen'} pending={disconnect.isPending} onClose={() => setDialog(null)} onConfirm={() => void remove()} />}
    </>
  );
}
