import { SwapVertRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useState } from 'react';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { kindLabels, topPlaces } from '../constants/labels';
import { useCinemaRoom } from '../hooks/useCinemaRoom';
import type { CinemaMember, CinemaTitle, TitleKind } from '../types/cinema';
import { ownRanking, urgencyOf } from '../utils/ranking';
import { possessive } from '../utils/texts';
import { FlameScale } from './FlameScale';
import { RankingDialog } from './RankingDialog';
import { RankRow } from './RankRow';
import { SortDialog } from './SortDialog';

/** Die Top 10 einer Person. Nur die eigene lässt sich sortieren. */
export function RankList({ member, titles, kind }: { member: CinemaMember; titles: CinemaTitle[]; kind: TitleKind }) {
  const { me, sideOf } = useCinemaRoom();
  const [dialog, setDialog] = useState<'sort' | 'all' | null>(null);
  const ranked = ownRanking(titles, member.id);
  const own = member.id === me.id;
  const heading = `${possessive(member.name)} Top 10`;
  return (
    <section className="fh-glass fh-rank-list" data-side={sideOf(member.id)} aria-label={heading}>
      <header>
        <MemberAvatar name={member.name} color={member.color} />
        <div><h2>{heading}</h2><small>{kindLabels[kind].many}, die am meisten brennen</small></div>
        {own && ranked.length > 1 && <Button size="small" startIcon={<SwapVertRounded />} onClick={() => setDialog('sort')}>Sortieren</Button>}
      </header>
      {ranked.length > 0
        ? <ol>{ranked.slice(0, topPlaces).map((title, index) => <RankRow key={title.id} place={index + 1} title={title}><FlameScale memberId={member.id} value={urgencyOf(title, member.id)} /></RankRow>)}</ol>
        : <p className="fh-rank-empty">{own ? `Noch keine ${kindLabels[kind].many}. Was willst du unbedingt sehen?` : `${member.name} hat hier noch nichts bewertet.`}</p>}
      {ranked.length > topPlaces && <Button className="fh-rank-more" onClick={() => setDialog(own ? 'sort' : 'all')}>Alle {ranked.length} ansehen</Button>}
      {dialog === 'sort' && <SortDialog titles={ranked} kind={kind} onClose={() => setDialog(null)} />}
      {dialog === 'all' && (
        <RankingDialog title={`${possessive(member.name)} Liste`} onClose={() => setDialog(null)}>
          {ranked.map((title, index) => <RankRow key={title.id} place={index + 1} title={title}><FlameScale memberId={member.id} value={urgencyOf(title, member.id)} /></RankRow>)}
        </RankingDialog>
      )}
    </section>
  );
}
