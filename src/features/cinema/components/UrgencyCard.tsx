import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { urgencyLabels } from '../constants/labels';
import { useSetWish } from '../hooks/useCinema';
import { useCinemaRoom } from '../hooks/useCinemaRoom';
import type { CinemaTitle } from '../types/cinema';
import { flameSum, ownRanking, urgencyOf, wishlist } from '../utils/ranking';
import { Flame, FlameScale } from './FlameScale';
import { UrgencyPicker } from './UrgencyPicker';

/** Wie dringend beide den Titel wollen. Ändern kann jede Person nur ihre eigene Zeile. */
export function UrgencyCard({ title }: { title: CinemaTitle }) {
  const { members, me, titles, sideOf, run } = useCinemaRoom();
  const wish = useSetWish();
  const wishes = wishlist(titles, title.kind);
  const change = (urgency: number) => void run(() => wish.mutateAsync({ id: title.id, urgency }), { failure: 'Das konnte nicht gespeichert werden.' });
  return (
    <section className="fh-glass fh-urgency-card">
      <header><h2 className="fh-panel-title"><Flame />Wie dringend {members.length > 1 ? 'ist das euch' : 'ist dir das'}?</h2><span><b>{flameSum(title, members)}</b> von {members.length * 5}</span></header>
      {members.map(member => {
        const value = urgencyOf(title, member.id);
        const place = ownRanking(wishes, member.id).findIndex(entry => entry.id === title.id) + 1;
        return (
          <div key={member.id} className="fh-urgency-row" data-side={sideOf(member.id)}>
            <MemberAvatar name={member.name} color={member.color} />
            <div><b>{member.name}</b><strong>{urgencyLabels[value]}</strong>{place > 0 && <small>Platz {place} bei {member.id === me.id ? 'dir' : member.name}</small>}</div>
            {member.id === me.id ? <UrgencyPicker compact label="Wie dringend ist dir das?" value={value} onChange={change} /> : <FlameScale memberId={member.id} value={value} />}
          </div>
        );
      })}
    </section>
  );
}
