import { AddRounded, ConfirmationNumberOutlined, PlayArrowRounded } from '@mui/icons-material';
import { Button, useMediaQuery, useTheme } from '@mui/material';
import { useState } from 'react';
import { AvatarStack } from '../../../components/atoms/AvatarStack';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { ChoiceChips } from '../../../components/molecules/ChoiceChips';
import { StatePanel } from '../../../components/molecules/StatePanel';
import { kindLabels } from '../constants/labels';
import { useCinemaRoom } from '../hooks/useCinemaRoom';
import type { TitleKind } from '../types/cinema';
import { runningSeries } from '../utils/episodes';
import { commonRanking, wishlist } from '../utils/ranking';
import { CinemaScreen } from './CinemaScreen';
import { CommonList } from './CommonList';
import { Flame } from './FlameScale';
import { RankList } from './RankList';
import { WatchingScreen } from './WatchingScreen';

/** Die Bühne: links und rechts die Top 10 der beiden, in der Mitte Leinwand und gemeinsame Liste. Am Handy eine Liste zum Umschalten. */
export function WishStage({ kind }: { kind: TitleKind }) {
  const { titles, members, me, partner, open } = useCinemaRoom();
  const phone = useMediaQuery(useTheme().breakpoints.down('sm'));
  const [view, setView] = useState('both');
  const wishes = wishlist(titles, kind);
  const ranked = commonRanking(wishes, members);
  const running = kind === 'series' ? runningSeries(titles) : [];
  const leader = running.length === 0 ? ranked[0] : undefined;
  if (wishes.length === 0 && running.length === 0) {
    return <StatePanel emoji="🍿" title={`Noch keine ${kindLabels[kind].many} auf der Liste.`} description="Tippt einen Titel ein. Plakat, Trailer und Handlung kommen von allein." action={<Button variant="contained" startIcon={<AddRounded />} onClick={() => open({ kind: 'add' })}>Eintragen</Button>} />;
  }
  const screen = running[0] ? <WatchingScreen key={running[0].id} title={running[0]} others={running.slice(1)} /> : leader && (
    <CinemaScreen
      key={leader.id}
      title={leader}
      showSum
      tag={<><Flame />Platz 1<span className="fh-only-wide"> · {partner ? 'Das wollt ihr beide' : 'Das willst du sehen'}</span></>}
      actions={play => <>
        <Button className="is-light" startIcon={<ConfirmationNumberOutlined />} onClick={() => open({ kind: 'plan', titleId: leader.id })}>Heute Abend schauen</Button>
        {play && <Button className="is-clear fh-only-wide" startIcon={<PlayArrowRounded />} onClick={play}>Trailer</Button>}
      </>}
    />
  );
  const common = <CommonList ranked={ranked} leaderOnScreen={leader !== undefined} rows={phone} />;
  const list = (memberId: string) => { const member = members.find(entry => entry.id === memberId); return member && <RankList key={member.id} member={member} titles={wishes} kind={kind} />; };
  if (phone) {
    return (
      <div className="fh-cinema-phone">
        {screen}
        {partner && <ChoiceChips
          className="fh-cinema-switch"
          label="Wessen Liste?"
          value={view}
          onChange={setView}
          options={[{ value: 'both', label: 'Wir', icon: <AvatarStack people={members} size={26} /> }, ...members.map(member => ({ value: member.id, label: member.name, icon: <MemberAvatar name={member.name} color={member.color} /> }))]}
        />}
        {view === 'both' ? common : list(view)}
      </div>
    );
  }
  return (
    <div className={`fh-cinema-stage${partner ? '' : ' is-solo'}`}>
      {list(me.id)}
      <div className="fh-cinema-middle">{screen}{common}</div>
      {partner && list(partner.id)}
    </div>
  );
}
