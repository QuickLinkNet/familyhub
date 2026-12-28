/** Vorschlag für den Gerätenamen, später in der Geräteliste zu sehen. */
export function suggestedDeviceLabel() {
  const agent = navigator.userAgent;
  if (/iPad|iPhone|iPod/i.test(agent)) return 'Mein iPhone / iPad';
  if (/Android/i.test(agent)) return 'Mein Android-Handy';
  if (/Windows/i.test(agent)) return 'Mein Windows-Gerät';
  if (/Macintosh/i.test(agent)) return 'Mein Mac';
  return 'Mein Familiengerät';
}

/** Ein iPad gibt sich als Mac aus, ein echter Mac hat aber keinen Touchscreen. */
export const isAppleMobile = () => /iPad|iPhone|iPod/i.test(navigator.userAgent) || (/Macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

/** Tablet oder Handy: Bedient wird mit dem Finger. */
export const isTouchDevice = () => window.matchMedia('(pointer: coarse)').matches;
