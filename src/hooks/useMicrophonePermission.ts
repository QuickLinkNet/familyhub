import { useEffect, useState } from 'react';

/** Darf FamilyHub das Mikrofon benutzen? `null`: unbekannt, oder das Gerät hat keins. */
export function useMicrophonePermission(): PermissionState | null {
  const [state, setState] = useState<PermissionState | null>(null);
  useEffect(() => {
    let status: PermissionStatus | null = null;
    let left = false;
    const show = () => { if (!left && status) setState(status.state); };
    const read = async () => {
      status?.removeEventListener('change', show);
      const devices = await navigator.mediaDevices.enumerateDevices();
      if (!devices.some(device => device.kind === 'audioinput')) return;
      status = await navigator.permissions.query({ name: 'microphone' as PermissionName });
      if (!left) status.addEventListener('change', show);
      show();
    };
    // Ältere Browser kennen die Frage nicht. Dann fragt eben erst der Anruf.
    const check = () => { if (document.visibilityState === 'visible') void read().catch(() => undefined); };
    check();
    // Wer aus den Einstellungen des Handys zurückkommt, hat es vielleicht gerade erlaubt.
    document.addEventListener('visibilitychange', check);
    return () => { left = true; document.removeEventListener('visibilitychange', check); status?.removeEventListener('change', show); };
  }, []);
  return state;
}
