import { HelpOutlineRounded } from '@mui/icons-material';
import { AppBar, Box, Chip, IconButton, Stack, Toolbar, Tooltip } from '@mui/material';
import { Link } from 'react-router-dom';
import { MemberAvatar } from '../atoms/MemberAvatar';
import { FamilyHubBrand } from '../atoms/FamilyHubBrand';
import { ReminderCenter } from '../../features/reminders/components/ReminderCenter';
import { ProfileMenu } from './ProfileMenu';

export function AppHeader({ user }: { user: { name: string; color: string } | null }) {
  return (
    <AppBar component="header" position="sticky" color="transparent" elevation={0}>
      <Toolbar sx={{ minHeight: { xs: 68, md: 76 } }}>
        <Box sx={{ display: { xs: 'block', md: 'none' }, ml: 0.5 }}><FamilyHubBrand compact /></Box>
        <Box sx={{ flex: 1 }} />
        <Stack direction="row" spacing={1} alignItems="center">
          <ReminderCenter />
          <Tooltip title="Hilfe & Anleitungen"><IconButton component={Link} to="/help" aria-label="Hilfe und Anleitungen öffnen"><HelpOutlineRounded /></IconButton></Tooltip>
          {user && <Chip avatar={<MemberAvatar name={user.name} sx={{ bgcolor: user.color }} />} label={user.name} variant="outlined" />}
          <ProfileMenu />
        </Stack>
      </Toolbar>
    </AppBar>
  );
}
