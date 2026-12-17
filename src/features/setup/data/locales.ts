/** Der Server kennt genau diese vier Werte. */
export const locales = [
  { value: 'de-DE', label: 'Deutsch (Deutschland)' },
  { value: 'de-AT', label: 'Deutsch (Österreich)' },
  { value: 'de-CH', label: 'Deutsch (Schweiz)' },
  { value: 'en-GB', label: 'English' },
] as const;

export const localeLabel = (value: string) => locales.find(locale => locale.value === value)?.label ?? value;
