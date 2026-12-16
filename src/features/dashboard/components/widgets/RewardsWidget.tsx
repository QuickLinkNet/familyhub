import { CardGiftcardRounded } from '@mui/icons-material';
import { Box, Typography } from '@mui/material';
import { MemberAvatar } from '../../../../components/atoms/MemberAvatar';
import { MeterBar } from '../../../../components/atoms/MeterBar';
import { WidgetCard } from '../../../../components/molecules/WidgetCard';
import { resolveMemberColor } from '../../../../theme/memberPalette';
import { useRewards } from '../../../rewards/hooks/useRewards';

export function RewardsWidget({ userId }: { userId?: string }) {
  const rewards = useRewards();
  const ranked = (rewards.data?.balances ?? []).filter(balance => balance.member.role === 'CHILD' || (balance.member.id === userId && balance.points > 0)).sort((a, b) => b.points - a.points);
  const nextFor = (points: number) => (rewards.data?.rewards ?? []).filter(reward => reward.costPoints > points).sort((a, b) => a.costPoints - b.costPoints)[0];
  const leader = ranked[0];
  const next = leader && nextFor(leader.points);
  const most = Math.max(1, ...ranked.map(balance => balance.points));
  return (
    <WidgetCard title="Schatzkiste" icon={<CardGiftcardRounded />} link={{ to: '/rewards', label: 'Einlösen' }} query={rewards}>
      {ranked.length === 0 && <Typography className="fh-widget-empty">Die ersten Sterne warten schon.</Typography>}
      {ranked.slice(0, 4).map(balance => (
        <Box key={balance.member.id} className="fh-star-line">
          <MemberAvatar name={balance.member.name} color={balance.member.color} />
          <strong>{balance.member.name}</strong>
          <MeterBar value={balance.points} max={nextFor(balance.points)?.costPoints ?? most} label={`${balance.member.name}: ${balance.points} Sterne`} color={resolveMemberColor(balance.member)} />
          <span>★ {balance.points}</span>
        </Box>
      ))}
      {leader && next && <Typography className="fh-star-hint">{leader.member.name} {next.costPoints - leader.points === 1 ? 'fehlt' : 'fehlen'} {next.costPoints - leader.points} ★ bis „{next.title}“</Typography>}
    </WidgetCard>
  );
}
