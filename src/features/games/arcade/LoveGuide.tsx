import { CallMergeRounded, FavoriteRounded, ShuffleRounded, SouthRounded } from '@mui/icons-material';
import { ArcadeGuide } from './ArcadeGuide';
import { LoveBoard } from './LoveBoard';
import type { Columns, Couple } from './loveNumbers';

/** Beispielfeld aus Zahlen je Spalte, von unten nach oben. */
function sample(numbers: readonly (readonly number[])[], hint: Couple | null) {
  let tile = 0;
  const columns: Columns = numbers.map(column => column.map(() => tile++));
  return <LoveBoard values={numbers.flat()} columns={columns} width={4} height={3} hint={hint} />;
}

const lessons = [
  {
    name: 'Zwei verliebte Zahlen', icon: <FavoriteRounded />, sample: sample([[4, 1, 5], [3, 2, 4], [5, 4, 3], [2, 5, 1]], [4, 7]),
    text: 'Ist die 6 verliebt, gehören 1 und 5 zusammen, 2 und 4 und zweimal die 3. Tipp beide an, dann lösen sie sich auf.'
  },
  {
    name: 'Nur direkte Nachbarn', icon: <CallMergeRounded />, sample: sample([[4, 1, 5], [3, 5, 4], [5, 4, 2], [2, 3, 1]], [5, 8]),
    text: 'Die beiden müssen sich berühren: nebeneinander oder übereinander. Schräg zählt nicht.'
  },
  {
    name: 'Alles rutscht nach', icon: <SouthRounded />, sample: sample([[4, 1, 5], [3], [5, 4, 3], [2, 5]], null),
    text: 'Was darüber liegt, rutscht nach unten, und leere Spalten schließen sich. So treffen sich neue Paare. Räum das ganze Feld leer!'
  },
  {
    name: 'Nichts passt mehr?', icon: <ShuffleRounded />, sample: sample([[4, 4], [5, 1, 2], [2, 3], [3]], null),
    text: 'Dann wird von selbst gemischt. Drei Herzen gibt es ohne Mischen und ohne Tipp, zwei mit einer Hilfe, sonst eins.'
  }
];

export const LoveGuide = ({ onClose }: { onClose: () => void }) => <ArcadeGuide lessons={lessons} onClose={onClose} />;
