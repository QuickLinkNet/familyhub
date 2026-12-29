import { CheckCircleRounded } from '@mui/icons-material';
import { MeterBar } from '../../../../components/atoms/MeterBar';
import { SectionHeading } from '../../../../components/molecules/SectionHeading';
import type { Career, Task } from '../career/careerStore';
import { Coins } from './Coins';

const Row = ({ title, detail, task: { have, goal, coins, done } }: { title: string; detail?: string; task: Task }) => (
  <li className={done ? 'is-done' : undefined}>
    <p><strong>{title}</strong>{detail && <small>{detail}</small>}</p>
    {done ? <CheckCircleRounded titleAccess="Geschafft" /> : <Coins plus amount={coins} />}
    {!done && goal > 1 && <><MeterBar value={have} max={goal} label={title} /><small>{have} von {goal}</small></>}
  </li>
);

/** Drei Aufgaben für heute und alle Erfolge. Wer einen Tag nicht spielt, verpasst nichts. */
export function GolfTasks({ career: { tasks, earned } }: { career: Career }) {
  const done = earned.filter(feat => feat.done).length;
  return (
    <>
      <section className="golf-tasks">
        <SectionHeading title="Heute" />
        <ul>{tasks.map(task => <Row key={task.id} title={task.text} task={task} />)}</ul>
      </section>
      <section className="golf-tasks">
        <SectionHeading title="Erfolge"><small>{done} von {earned.length}</small></SectionHeading>
        <ul>{earned.map(feat => <Row key={feat.id} title={feat.name} detail={feat.text} task={feat} />)}</ul>
      </section>
    </>
  );
}
