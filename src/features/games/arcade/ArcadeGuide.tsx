import { useState, type ReactNode } from 'react';
import { ArrowForwardRounded } from '@mui/icons-material';
import { ArcadeDialog } from './ArcadeShell';

export interface ArcadeLesson {
  name: string;
  text: string;
  icon: ReactNode;
  /** Kleines Feld, das die Regel zeigt. */
  sample: ReactNode;
}

/** „So geht’s“ von Zahlenfunken: eine Regel je Seite, mit Beispiel. */
export function ArcadeGuide({ lessons, onClose }: { lessons: readonly ArcadeLesson[]; onClose: () => void }) {
  const [index, setIndex] = useState(0);
  const lesson = lessons[index];
  const last = index === lessons.length - 1;
  return <ArcadeDialog open onClose={onClose} title="So geht’s" className="number-dialog">
    <div className="number-help-sample" key={index}>{lesson.sample}</div>
    <h3>{lesson.name}</h3>
    <p>{lesson.text}</p>
    <div className="number-help-controls">
      <div role="group" aria-label="Regeln">
        {lessons.map(({ name, icon }, item) => <button key={name} className="arc-icon" type="button" aria-label={name}
          aria-pressed={index === item} onClick={() => setIndex(item)}>{icon}</button>)}
      </div>
      <button className="arc-primary" type="button" onClick={() => last ? onClose() : setIndex(index + 1)}>
        {last ? 'Los!' : 'Weiter'} <ArrowForwardRounded aria-hidden="true" />
      </button>
    </div>
  </ArcadeDialog>;
}
