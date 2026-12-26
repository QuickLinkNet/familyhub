/** Kurze Rufe rund um den Teller. Fest nach Platz, damit beim Nachladen nichts springt. */
const calls = ['Jaaa!', 'Mmmh!', '', '', 'Endlich!'];
export const callFor = (place: number) => calls[place % calls.length];

/** „ohne Butter, Mehl, Öl und Muskat“, bei vielen „ohne Butter, Mehl, Öl und 3 weitere“. */
export function leftOutLine(names: string[]) {
  if (!names.length) return null;
  const shown = names.length > 4 ? [...names.slice(0, 3), `${names.length - 3} weitere`] : names;
  return `ohne ${shown.length === 1 ? shown[0] : `${shown.slice(0, -1).join(', ')} und ${shown[shown.length - 1]}`}`;
}
