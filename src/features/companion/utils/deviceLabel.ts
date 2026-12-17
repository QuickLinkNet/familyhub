/** Vorschlag für den Gerätenamen, später in der Geräteliste zu sehen. */
export function suggestedDeviceLabel() {
  const agent = navigator.userAgent;
  if (/iPad|iPhone|iPod/i.test(agent)) return 'Mein iPhone / iPad';
  if (/Android/i.test(agent)) return 'Mein Android-Handy';
  if (/Windows/i.test(agent)) return 'Mein Windows-Gerät';
  if (/Macintosh/i.test(agent)) return 'Mein Mac';
  return 'Mein Familiengerät';
}

export const isAppleMobile = () => /iPad|iPhone|iPod/i.test(navigator.userAgent);
