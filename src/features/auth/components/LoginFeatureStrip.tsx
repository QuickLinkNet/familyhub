import { CalendarMonthOutlined, DevicesOutlined, GroupsOutlined } from '@mui/icons-material';
import { Box, Stack, Typography } from '@mui/material';

const features = [
  { title: 'Unser Familien-Organizer', detail: 'Termine · Aufgaben · Essen · Schule', Icon: CalendarMonthOutlined },
  { title: 'Für die ganze Familie', detail: 'Einfach · Übersichtlich · Gemeinsam', Icon: GroupsOutlined },
  { title: 'Zuhause & unterwegs', detail: 'Desktop · Tablet · Wanddisplay · Mobile', Icon: DevicesOutlined }
];

export function LoginFeatureStrip() {
  return <Box className="fh-login-features">{features.map(({ title, detail, Icon }) => <Stack key={title} className="fh-login-feature" direction="row" alignItems="center" gap={1.5}>
    <Box className="fh-login-feature-icon"><Icon /></Box>
    <Box><Typography component="strong">{title}</Typography><Typography component="span">{detail}</Typography></Box>
  </Stack>)}</Box>;
}
