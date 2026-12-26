import { registerSW } from 'virtual:pwa-register';
import { appRouter } from '../router';
import { mayReload } from './mayReload';

const minute = 60_000;
const hour = 60 * minute;
const inUse = '[role="dialog"], input:focus, textarea:focus, [contenteditable="true"]:focus';

/**
 * Hält die App aktuell, auch wenn sie nur aus dem Hintergrund zurückkommt oder tagelang an der Wand hängt.
 * Eine neue Version lädt still, sobald es niemanden stört, spätestens beim nächsten Seitenwechsel.
 */
export function keepUpdated() {
  let registration: ServiceWorkerRegistration | undefined;
  let checkedAt = 0;
  let touchedAt = 0;
  let shownAt = Date.now();
  let outdated = false;
  let path = window.location.pathname;

  const search = () => {
    if (!registration || Date.now() - checkedAt < minute) return;
    checkedAt = Date.now();
    // Ohne Netz klappt es beim nächsten Mal.
    registration.update().catch(() => undefined);
  };
  const refresh = () => {
    const busy = document.querySelector(inUse) !== null || window.location.pathname.includes('/games/');
    if (outdated && mayReload({ busy, touchedAt, shownAt, now: Date.now() })) window.location.reload();
  };
  const touch = () => { touchedAt = Date.now(); };

  registerSW({
    immediate: true,
    onNeedReload: () => { outdated = true; refresh(); },
    onRegisteredSW: (_url, registered) => {
      registration = registered;
      window.setTimeout(search, 2500);
    },
  });
  window.addEventListener('pointerdown', touch, { capture: true, passive: true });
  window.addEventListener('keydown', touch, { capture: true });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    shownAt = Date.now();
    search();
    refresh();
  });
  window.setInterval(() => { search(); refresh(); }, hour);
  appRouter.subscribe(({ location }) => {
    if (location.pathname === path) return;
    path = location.pathname;
    if (outdated) window.location.reload();
  });
}
