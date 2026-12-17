import { Box, Button } from '@mui/material';
import { Link } from 'react-router-dom';
import { PageHeading } from '../../../components/molecules/PageHeading';
import { StatePanel } from '../../../components/molecules/StatePanel';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { AdminBoard } from '../components/AdminBoard';

export function AdminPage() {
  if (useCurrentUser().user?.role === 'ADMIN') return <AdminBoard />;
  return (
    <Box>
      <PageHeading eyebrow="Administration" title="Psst," accent="geheim." />
      <StatePanel emoji="🔑" title="Das ist der Technikraum." description="Hier kommen nur Admins rein. Frag in der Familie, wer das bei euch ist." action={<Button variant="contained" component={Link} to="/">Zur Übersicht</Button>} />
    </Box>
  );
}
