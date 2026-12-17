import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { Stars } from '../../../components/atoms/Stars';
import { ChoiceChips } from '../../../components/molecules/ChoiceChips';
import { resolveMemberColor } from '../../../theme/memberPalette';
import { paletteAccent } from '../../../theme/paletteAccent';
import type { RewardsView } from '../hooks/useRewardsView';
import type { Reward, RewardBalance } from '../types/reward';
import { nextWish, starsLabel } from '../utils/wishes';

const star = 'M0-11l3.200 6.700 7.300 1-5.300 5.100 1.300 7.200L0 5.600l-6.500 3.400 1.300-7.200-5.300-5.100 7.300-1z';
const places = Array.from({ length: 48 }, (_, index) => {
  const row = Math.floor(index / 6);
  const column = index % 6;
  return { x: 20 + column * 14 + (row % 2 ? 7 : 0), y: 122 - row * 15, turn: (row * 31 + column * 47) % 70 };
}).filter(place => place.x < 102);

/** Glas, gefüllt bis zum nächsten Wunsch. Die Sterne darin sind Schmuck, es zählt die Zahl. */
function JarPicture({ share }: { share: number }) {
  return (
    <svg className="fh-jar-picture" viewBox="0 0 120 146" aria-hidden="true">
      <path className="is-glass" d="M26 24h68q0 8 8 14 8 7 8 18v66q0 16-16 16H26q-16 0-16-16V56q0-11 8-18 8-6 8-14z" />
      <g className="is-stars">{places.filter(place => place.y > 128 - share * 92).map(place => <path key={`${place.x}-${place.y}`} d={star} transform={`translate(${place.x} ${place.y}) rotate(${place.turn}) scale(.72)`} />)}</g>
      <path className="is-shine" d="M22 54v58" />
      <rect className="is-lid" x="22" y="10" width="76" height="16" rx="6" />
    </svg>
  );
}

function StarJar({ saver: { member, points }, rewards }: { saver: RewardBalance; rewards: Reward[] }) {
  const wish = nextWish(rewards, points);
  return (
    <span className="fh-jar" style={paletteAccent(resolveMemberColor(member)).css}>
      <JarPicture share={wish ? Math.max(0, points) / wish.costPoints : rewards.length ? 1 : Math.min(1, points / 50)} />
      <span className="fh-jar-text">
        <span className="fh-jar-name"><MemberAvatar name={member.name} color={member.color} />{member.name}</span>
        <strong><Stars value={points} /></strong>
        <small>{wish ? <>noch {wish.costPoints - points} bis {wish.icon}<span> {wish.title}</span></> : rewards.length ? 'Reicht für alles' : 'Noch kein Wunsch im Regal'}</small>
      </span>
    </span>
  );
}

/** Ein Glas je Kind. Die Auswahl steuert das Regal. */
export function StarJars({ view }: { view: RewardsView }) {
  return (
    <ChoiceChips
      className="fh-jars"
      label="Für wen?"
      scroll={view.savers.length > 3}
      value={view.selected?.member.id ?? ''}
      onChange={view.select}
      options={view.savers.map(saver => ({ value: saver.member.id, name: `${saver.member.name}, ${starsLabel(saver.points)}`, label: <StarJar saver={saver} rewards={view.rewards} /> }))}
    />
  );
}
