import { AddRounded, LooksTwoRounded, OpenWithRounded, WrapTextRounded } from '@mui/icons-material';
import { ArcadeGuide } from './ArcadeGuide';
import { NumberBoard } from './NumberBoard';
import type { NumberLink } from './numberMatch';

interface Lesson {
  name: string;
  text: string;
  icon: typeof AddRounded | null;
  columns: number;
  cells: readonly number[];
  hint?: NumberLink;
  freshFrom?: number;
}

const lessons: readonly Lesson[] = [
  {
    name: 'Gleiche Zahlen', icon: LooksTwoRounded, columns: 4, cells: [2, 2, 5, 9, 8, 1, 7, 4, 3, 6, 9, 5], hint: { from: 0, to: 1, wrap: false, gap: 0 },
    text: 'Tipp zwei gleiche Zahlen an, die sich berühren. Sie werden durchgestrichen.'
  },
  {
    name: 'Zusammen zehn', icon: null, columns: 4, cells: [6, 3, 7, 1, 5, 8, 4, 2, 9, 1, 6, 8], hint: { from: 1, to: 2, wrap: false, gap: 0 },
    text: 'Auch zwei Zahlen, die zusammen 10 ergeben, sind ein Paar: 1 und 9, 2 und 8, 3 und 7, 4 und 6.'
  },
  {
    name: 'In alle Richtungen', icon: OpenWithRounded, columns: 4, cells: [4, 1, 7, 2, 9, -3, 5, 8, 6, 2, 4, 3], hint: { from: 0, to: 10, wrap: false, gap: 1 },
    text: 'Ein Paar darf nebeneinander, übereinander oder schräg liegen. Durchgestrichene Zahlen dazwischen stören nicht. Weite Paare geben 4 Punkte.'
  },
  {
    name: 'Um die Ecke', icon: WrapTextRounded, columns: 4, cells: [5, 1, 3, 8, 2, 6, 9, 4, 7, 5, 1, 3], hint: { from: 3, to: 4, wrap: true, gap: 0 },
    text: 'Die letzte Zahl einer Reihe passt auch zur ersten Zahl der nächsten Reihe. Ist eine Reihe leer, verschwindet sie und bringt 10 Punkte.'
  },
  {
    name: 'Nichts passt mehr?', icon: AddRounded, columns: 4, cells: [1, -5, -5, 7, -2, 8, 1, 7, 8], freshFrom: 6,
    text: 'Das Plus schreibt alle übrigen Zahlen noch einmal unten an. Das geht fünfmal pro Runde. Leeres Feld heißt gewonnen: 150 Punkte und eine neue Runde.'
  }
];

const guide = lessons.map(({ name, text, icon: Icon, columns, cells, hint, freshFrom }) => ({
  name, text, icon: Icon ? <Icon aria-hidden="true" /> : '10',
  sample: <NumberBoard columns={columns} cells={cells} hint={hint} gesture freshFrom={freshFrom} />
}));

export const NumberGuide = ({ onClose }: { onClose: () => void }) => <ArcadeGuide lessons={guide} onClose={onClose} />;
