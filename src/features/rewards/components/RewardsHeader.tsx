import { AddRounded, StarRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { Stars } from '../../../components/atoms/Stars';
import { PageHeading } from '../../../components/molecules/PageHeading';
import { formatDay } from '../../../utils/dates';
import type { RewardsView } from '../hooks/useRewardsView';
import { nextWish, starsLabel } from '../utils/wishes';

/** Stände der Eltern, am Rechner im Kopf, sonst unter dem Sternenbuch. */
export function ParentBalances({ view, className }: { view: RewardsView; className: string }) {
  if (!view.parents.length) return null;
  return (
    <div className={`fh-parent-balances ${className}`} role="list" aria-label="Sterne der Eltern">
      {view.parents.map(({ member, points }) => <span key={member.id} role="listitem"><MemberAvatar name={member.name} color={member.color} />{member.name} <Stars value={points} /></span>)}
    </div>
  );
}

export function RewardsHeader({ view, ready, onBonus, onCreate }: { view: RewardsView; ready: boolean; onBonus: () => void; onCreate: () => void }) {
  const today = new Date();
  const wish = view.own && nextWish(view.rewards, view.own.points);
  return (
    <PageHeading
      eyebrow={`Schätze · ${formatDay(today, { weekday: 'long', day: 'numeric', month: 'long' })}`}
      eyebrowMobile={`Schätze · ${formatDay(today, { day: 'numeric', month: 'long' })}`}
      title="Worauf"
      accent="sparen wir?"
      titleMobile="Unsere"
      accentMobile="Schätze"
      actions={view.isAdult ? <>
        <ParentBalances view={view} className="is-head" />
        <Button className="fh-compact-action fh-bonus-action" variant="outlined" aria-label="Bonus-Sterne schenken" disabled={!ready} startIcon={<StarRounded />} onClick={onBonus}><span>Bonus</span></Button>
        <span className="fh-only-wide"><Button variant="contained" disabled={!ready} startIcon={<AddRounded />} onClick={onCreate}>Belohnung</Button></span>
      </> : view.own && ready && (
        <p className="fh-star-pill fh-only-wide"><StarRounded /> {starsLabel(view.own.points)}{wish && ` · noch ${wish.costPoints - view.own.points} bis ${wish.icon}`}</p>
      )}
    />
  );
}
