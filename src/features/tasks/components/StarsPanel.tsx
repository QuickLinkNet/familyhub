import { ArrowForwardRounded, StarRounded } from '@mui/icons-material';
import { Box, LinearProgress, Stack, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { resolveMemberColor } from '../../../theme/memberPalette';
import { useRewards } from '../../rewards/hooks/useRewards';
import type { Reward, RewardBalance } from '../../rewards/types/reward';

export function StarsPanel({ userId }: { userId: string | null }) {
  const rewards = useRewards();
  const children = (rewards.data?.balances ?? []).filter(balance => balance.member.role === 'CHILD');
  return <Box className="fh-tasks-aside-card fh-stars-panel"><Stack direction="row" justifyContent="space-between" alignItems="center"><Typography className="fh-aside-title"><StarRounded /> Sterne</Typography><Link to="/rewards">Schätze <ArrowForwardRounded /></Link></Stack>
    {children.length === 0 && <Typography color="text.secondary">Noch keine Kinderprofile angelegt.</Typography>}
    <Stack spacing={1.5} mt={1.5}>{children.map(balance => <StarRow key={balance.member.id} balance={balance} highlighted={balance.member.id === userId} rewards={rewards.data?.rewards ?? []} />)}</Stack>
  </Box>;
}

function StarRow({ balance, highlighted, rewards }: { balance: RewardBalance; highlighted: boolean; rewards: Reward[] }) {
  const color = resolveMemberColor(balance.member);
  const next = rewards.filter(reward => reward.costPoints > balance.points).sort((a, b) => a.costPoints - b.costPoints)[0];
  const percent = next ? Math.min(100, Math.round((balance.points / next.costPoints) * 100)) : 100;
  return <Stack className={`fh-star-row${highlighted ? ' is-highlighted' : ''}`} direction="row" alignItems="center" gap={1} style={{ '--task-member-color': color } as React.CSSProperties}><MemberAvatar name={balance.member.name} color={balance.member.color} sx={{ width: 40, height: 40 }} /><Box flex={1} minWidth={0}><Stack direction="row" justifyContent="space-between"><Typography fontWeight={800}>{balance.member.name}</Typography><Typography className="fh-star-number">{balance.points} <StarRounded /></Typography></Stack><LinearProgress variant="determinate" value={percent} /><Typography variant="caption" color="text.secondary">{next ? `noch ${next.costPoints - balance.points} bis ${next.icon} ${next.title}` : 'Nächstes Ziel erreicht'}</Typography></Box></Stack>;
}
