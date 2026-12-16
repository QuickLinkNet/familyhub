import { NotificationsActiveOutlined, NotificationsNoneRounded } from '@mui/icons-material';
import { Button, Typography } from '@mui/material';
import { PanelCard } from '../../../components/molecules/PanelCard';
import { SwitchRow } from '../../../components/molecules/SwitchRow';
import { useBrowserNotifications } from '../../reminders/hooks/useBrowserNotifications';
import { useReminders } from '../../reminders/hooks/useReminders';
import { ThisDeviceNote } from './ThisDeviceNote';

/** Push-Nachrichten für diesen Browser. */
export function DeviceMessagesCard() {
  const { status, error, enable, disable, test } = useBrowserNotifications(useReminders().data);
  const blocked = status.permission === 'denied';
  return (
    <PanelCard title="Nachrichten" icon={<NotificationsNoneRounded />} action={<ThisDeviceNote />}>
      {status.supported
        ? <SwitchRow
          title="Auf diesem Gerät melden"
          note={blocked ? 'Der Browser blockiert Nachrichten. Erlaube sie in den Website-Einstellungen.' : 'Termine, Aufgaben und Hinweise'}
          checked={status.enabled && !blocked}
          disabled={blocked || status.loading}
          onChange={on => void (on ? enable() : disable())}
        />
        : <Typography className="fh-widget-empty">Dieser Browser kann keine Nachrichten empfangen.</Typography>}
      {error && <p className="fh-field-error" role="alert">{error}</p>}
      {status.enabled && !blocked && <Button className="fh-message-test" variant="outlined" startIcon={<NotificationsActiveOutlined />} onClick={() => void test()}>Probenachricht senden</Button>}
    </PanelCard>
  );
}
