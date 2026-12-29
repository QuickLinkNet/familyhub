import type { News } from '../career/careerStore';
import { Coins } from './Coins';

/** Was es gerade gab: Münzen fürs Spielen, geschaffte Aufgaben, Erfolge. Kommt nach, sobald der Server gerechnet hat. */
export function Earnings({ news }: { news: News[] }) {
  if (news.length === 0) return null;
  return (
    <ul className="golf-earnings" aria-label="Verdient" aria-live="polite">
      {news.map(({ text, coins }, index) => <li key={index}><span>{text}</span><Coins plus amount={coins} /></li>)}
    </ul>
  );
}
