export type DeviceKind = 'android' | 'ios' | 'desktop';

/** Nur für passende Hinweise in Anleitungen, nie für Funktionen. iPads melden sich als Mac mit Touch. */
export function deviceKind(): DeviceKind {
  if (/android/i.test(navigator.userAgent)) return 'android';
  if (/iphone|ipad|ipod/i.test(navigator.userAgent) || (/macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1)) return 'ios';
  return 'desktop';
}

/** Vom Startbildschirm geöffnet, also ohne Adresszeile. */
export function isInstalledApp(): boolean {
  const iosNavigator = navigator as Navigator & { standalone?: boolean };
  return window.matchMedia('(display-mode: standalone)').matches || iosNavigator.standalone === true;
}
