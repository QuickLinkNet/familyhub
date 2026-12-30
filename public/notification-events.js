const isApp = client => new URL(client.url).origin === self.location.origin;
const openWindows = () => self.clients.matchAll({ type: 'window', includeUncontrolled: true });
/** So lange klingelt eine Nachricht. Dann kommt die nächste, oder jemand ist an einem anderen Gerät rangegangen. */
const ringMs = 20_000;

async function stopRinging(tag, at) {
  await new Promise(resolve => setTimeout(resolve, ringMs));
  for (const notice of await self.registration.getNotifications({ tag })) if (notice.data?.at === at) notice.close();
}

self.addEventListener('push', event => {
  let payload = {};
  try { payload = event.data ? event.data.json() : {}; } catch { payload = {}; }
  const icon = new URL('icon-192-v2.png', self.registration.scope).href;
  const isCall = payload.kind === 'call';
  const tag = payload.tag || 'familyhub-reminders';
  const at = Date.now();
  event.waitUntil(openWindows().then(async windows => {
    // Ist die App offen, klingelt sie schon selbst.
    const isRinging = isCall && windows.some(client => isApp(client) && client.visibilityState === 'visible');
    await self.registration.showNotification(payload.title || 'FamilyHub', {
      body: payload.body || 'Es gibt etwas Neues für deine Familie.',
      icon,
      badge: icon,
      tag,
      ...(isCall ? { renotify: !isRinging, requireInteraction: true, silent: isRinging, ...(isRinging ? {} : { vibrate: [400, 200, 400, 200, 400] }) } : {}),
      data: { href: typeof payload.href === 'string' ? payload.href : '/', isCall, at }
    });
    if (isCall) await stopRinging(tag, at);
  }));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const { href, isCall } = event.notification.data ?? {};
  const requested = new URL(typeof href === 'string' ? href : '/', self.location.origin);
  const target = requested.origin === self.location.origin ? requested.href : self.location.origin + '/';
  event.waitUntil(openWindows().then(async windows => {
    const existing = windows.find(isApp);
    if (existing) {
      // Ein Anruf legt sich über jede Seite. Neu laden würde nur Zeit kosten und vielleicht ein Spiel.
      if (!isCall) await existing.navigate(target);
      return existing.focus();
    }
    return self.clients.openWindow(target);
  }));
});
