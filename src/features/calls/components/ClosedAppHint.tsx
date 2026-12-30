import { NotificationsActiveOutlined } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useState } from 'react';
import { BrowserNotificationDialog } from '../../reminders/components/BrowserNotificationDialog';
import { useReminderWatch } from '../../reminders/hooks/useReminderWatch';

/** Ohne Nachrichten merkt man Anrufe nur, solange die App offen ist. */
export function ClosedAppHint() {
  const { status, error, enable, disable, test } = useReminderWatch();
  const [isOpen, setIsOpen] = useState(false);
  if (status.loading || status.enabled || !status.supported) return null;
  return (
    <aside className="fh-glass fh-call-hint">
      <NotificationsActiveOutlined />
      <p><strong>Auch bei geschlossener App?</strong><span>Dann kommt eine Nachricht, wenn jemand anruft.</span></p>
      <Button variant="outlined" onClick={() => setIsOpen(true)}>Einschalten</Button>
      <BrowserNotificationDialog open={isOpen} status={status} error={error} onClose={() => setIsOpen(false)} onEnable={() => void enable()} onDisable={disable} onTest={() => void test()} />
    </aside>
  );
}
