export const dayMinutes = 24 * 60;

export const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

/** Läuft über Mitternacht weiter. */
export const toTime = (minutes: number) => {
  const inDay = ((minutes % dayMinutes) + dayMinutes) % dayMinutes;
  return `${String(Math.floor(inDay / 60)).padStart(2, '0')}:${String(inDay % 60).padStart(2, '0')}`;
};

/** „22 Uhr“, „22 Uhr 15“. */
export const spokenTime = (time: string) => {
  const [hours, minutes] = time.split(':').map(Number);
  return `${hours} Uhr${minutes ? ` ${minutes}` : ''}`;
};

/** Dauer von `start` bis `end`, auch über Mitternacht: „9“, „8 ½“. */
export function durationLabel(start: string, end: string) {
  const minutes = (toMinutes(end) - toMinutes(start) + dayMinutes) % dayMinutes;
  if (minutes === 0) return '–';
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const part = { 0: '', 15: '¼', 30: '½', 45: '¾' }[rest];
  if (part === undefined) return `${hours}:${String(rest).padStart(2, '0')}`;
  return [hours || (part ? '' : '0'), part].filter(Boolean).join(' ');
}
