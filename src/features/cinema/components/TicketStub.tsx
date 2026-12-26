import { clock, endOf } from '../utils/evening';

const bars = [2, 5, 6, 10, 13, 17, 18, 22, 25, 29, 32, 33, 37, 41, 43, 46, 50, 52, 55];

/** Eintrittskarte für die eigene Couch. */
export function TicketStub({ title, start, minutes, seats }: { title: string; start: Date; minutes: number; seats: number }) {
  return (
    <div className="fh-ticket">
      <div className="fh-ticket-main">
        <small>Heute im Heimkino</small>
        <b>{title}</b>
        <dl><div><dt>Beginn</dt><dd>{clock(start)}</dd></div><div><dt>Ende</dt><dd>{clock(endOf(start, minutes))}</dd></div><div><dt>Saal</dt><dd>Couch</dd></div></dl>
      </div>
      <div className="fh-ticket-stub">
        <small>Reihe 1</small>
        <b>{seats === 1 ? 'Platz 1' : 'Platz 1+2'}</b>
        <svg viewBox="0 0 60 26" aria-hidden="true">{bars.map((x, index) => <path key={x} d={`M${x} 0v26`} stroke="currentColor" strokeWidth={index % 3 ? 1.2 : 2.4} />)}</svg>
      </div>
    </div>
  );
}
