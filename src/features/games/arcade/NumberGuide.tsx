import { useId, useState, type CSSProperties } from 'react';
import {
  ArrowForwardRounded, AutoAwesomeRounded, CloseRounded, EastRounded, LooksTwoRounded,
  SwapHorizRounded, TouchAppRounded
} from '@mui/icons-material';
import { Dialog } from '@mui/material';

type Point = readonly [number, number];
export type NumberRay = readonly [Point, Point];
export type NumberLesson = 'pair' | 'slide' | 'lantern' | 'ten';

const examples = {
  pair: {
    name: 'Gleiche Zahlen', description: 'Zieh eine 2 zur anderen 2 oder tipp beide an. Ab Level 4 braucht der Funke einen freien, geraden Weg.',
    first: 2, last: 2, icon: LooksTwoRounded
  },
  slide: {
    name: 'Einen Stein schieben', description: 'Zieh den Stein auf ein freies Nachbarfeld. Der Pfeil zeigt, wohin du ihn schieben kannst. Der Schiebezähler sinkt dabei um eins.',
    first: 4, last: 0, icon: SwapHorizRounded
  },
  lantern: {
    name: 'Laterne anzünden', description: 'Verbinde zwei passende Steine über eine Laterne. Ein Level ist fertig, wenn alle Steine weg sind und alle Laternen leuchten.',
    first: 2, last: 2, icon: AutoAwesomeRounded
  },
  ten: {
    name: 'Zusammen zehn', description: 'Ab Level 7 passt auch ein Zehnerpaar. Drei Punkte und sieben Punkte füllen gemeinsam alle zehn Plätze.',
    first: 3, last: 7, icon: LooksTwoRounded
  }
} satisfies Record<NumberLesson, { name: string; description: string; first: number; last: number; icon: typeof TouchAppRounded }>;
const lessons = Object.keys(examples) as NumberLesson[];

export function NumberPips({ value }: { value: number }) {
  return <span className="number-pips" aria-hidden="true">{Array.from({ length: value }, (_, pip) => <i key={pip} />)}</span>;
}

export function NumberLantern({ lit }: { lit: boolean }) {
  return <span className="number-lantern" data-lit={lit} aria-hidden="true"><i /></span>;
}

export function NumberGesture({ path }: { path: NumberRay }) {
  const [[x, y], [toX, toY]] = path;
  return <span className="number-gesture" aria-hidden="true" style={{
    '--gesture-x': `${x}%`, '--gesture-y': `${y}%`,
    '--gesture-end-x': `${toX}%`, '--gesture-end-y': `${toY}%`
  } as CSSProperties}><TouchAppRounded /></span>;
}

export function NumberGuide({ initial, onClose }: { initial: NumberLesson; onClose: () => void }) {
  const titleId = useId();
  const [lesson, setLesson] = useState(initial);
  const example = examples[lesson];
  const slide = lesson === 'slide';
  const lamp = lesson === 'lantern';
  const next = lessons[(lessons.indexOf(lesson) + 1) % lessons.length];
  return <Dialog open onClose={onClose} aria-labelledby={titleId} fullWidth maxWidth="xs"
    slotProps={{ paper: { className: 'arc-dialog number-guide-dialog', style: { background: 'var(--arc-paper)' } } }}>
    <div className="arc-dialog-head"><h2 id={titleId}>So geht’s</h2>
      <button className="arc-icon" type="button" aria-label="Erklärung schließen" onClick={onClose}><CloseRounded /></button>
    </div>
    <div className="number-help-sample" key={lesson} data-lesson={lesson} aria-hidden="true">
      <div className="number-tile number-example-source" data-value={example.first}>
        <strong>{example.first}</strong><NumberPips value={example.first} />
      </div>
      <div className="number-hole">
        {lamp ? <NumberLantern lit={false} /> : <EastRounded className="number-slide-arrow" />}
      </div>
      {slide ? <div className="number-hole" /> : <div className="number-tile number-example-end" data-value={example.last}>
        <strong>{example.last}</strong><NumberPips value={example.last} />
      </div>}
      <NumberGesture path={[[17, 47], [slide ? 50 : 83, 47]]} />
    </div>
    {lesson === 'ten' && <div className="number-ten-frame" aria-hidden="true">{Array.from({ length: 10 }, (_, pip) =>
      <i key={pip} data-first={pip < 3} />)}</div>}
    <h3>{example.name}</h3>
    <p>{example.description}</p>
    <div className="number-help-controls">
      <div role="group" aria-label="Beispiele">
        {lessons.map(item => {
          const Icon = examples[item].icon;
          return <button key={item} className="arc-icon" type="button" aria-label={examples[item].name}
            aria-pressed={lesson === item} onClick={() => setLesson(item)}>
            {item === 'ten' ? '10' : <Icon aria-hidden="true" />}
          </button>;
        })}
      </div>
      <button className="arc-primary" type="button" aria-label="Nächstes Beispiel" onClick={() => setLesson(next)}><ArrowForwardRounded /></button>
    </div>
  </Dialog>;
}
