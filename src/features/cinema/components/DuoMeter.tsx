import { urgencies } from '../constants/labels';
import { useCinemaRoom } from '../hooks/useCinemaRoom';
import type { CinemaTitle } from '../types/cinema';
import { flameSum, urgencyOf } from '../utils/ranking';

/** Zehner-Balken: links ihr selbst, rechts die andere Person. Man sieht sofort, ob beide wollen. */
export function DuoMeter({ title }: { title: CinemaTitle }) {
  const { me, partner, members } = useCinemaRoom();
  const values = members.map(member => `${member.name} ${urgencyOf(title, member.id)}`).join(', ');
  const half = (memberId: string, side: 'one' | 'two') => urgencies.map(step => (
    <i key={`${side}${step}`} data-side={side} style={{ order: partner && side === 'one' ? -step : step }} className={step <= urgencyOf(title, memberId) ? 'is-lit' : undefined} />
  ));
  return (
    <span className="fh-duo-meter" role="img" aria-label={`Zusammen ${flameSum(title, members)} von ${members.length * 5}. ${values}`}>
      {half(me.id, 'one')}
      {partner && <><b />{half(partner.id, 'two')}</>}
    </span>
  );
}
