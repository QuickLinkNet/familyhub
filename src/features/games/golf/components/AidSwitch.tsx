import { SwitchRow } from '../../../../components/molecules/SwitchRow';
import type { Aid } from './CourseView';

/** Zielhilfe an oder aus. Jede Person stellt sie für sich ein, auch wenn alle zusammen spielen. */
export function AidSwitch({ aid: { on, turn } }: { aid: Aid }) {
  return <SwitchRow title="Zielhilfe" note={on ? 'Der Bogen rechnet Wind und Gefälle für dich ein.' : 'Wind und Gefälle schätzt du selbst. Dafür zählen Münzen für die Bahn und für Kunststücke doppelt.'} checked={on} onChange={turn} />;
}
