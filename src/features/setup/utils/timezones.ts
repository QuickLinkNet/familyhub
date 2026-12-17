export interface TimezoneOption {
  value: string;
  label: string;
}

const city = (zone: string) => (zone.split('/').at(-1) ?? zone).replaceAll('_', ' ');
const region = (zone: string) => zone.split('/').slice(0, -1).join(', ').replaceAll('_', ' ');

export const deviceTimezone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Berlin';

/** Alle Zeitzonen als Stadt, gleiche Namen mit Region. Leer, wenn der Browser keine Liste kennt. */
export function timezoneOptions(): TimezoneOption[] {
  if (typeof Intl.supportedValuesOf !== 'function') return [];
  const zones = [...new Set([...Intl.supportedValuesOf('timeZone'), deviceTimezone()])];
  const names = zones.map(city);
  return zones
    .map((value, index) => ({ value, label: names.indexOf(names[index]) === names.lastIndexOf(names[index]) ? names[index] : `${names[index]} (${region(value)})` }))
    .sort((a, b) => a.label.localeCompare(b.label, 'de'));
}

export const timezoneLabel = city;
