/** So kennzeichnet der Server Nachrichten zu Anrufen, siehe `PushService::call`. */
const callTag = 'familyhub-call';

/** Räumt „… ruft an“ weg, sobald man rangegangen ist oder aufgelegt hat. „Verpasster Anruf“ bleibt stehen. */
export async function clearCallNotice() {
  if (!('serviceWorker' in navigator)) return;
  const registration = await navigator.serviceWorker.getRegistration();
  const notices = await registration?.getNotifications({ tag: callTag });
  notices?.forEach(notice => { if ((notice.data as { isCall?: boolean } | null)?.isCall) notice.close(); });
}
