import { ChevronLeftRounded, HomeOutlined } from '@mui/icons-material';
import { Button } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import { DoorTitle } from '../../../components/atoms/DoorTitle';
import { HillScene } from '../../../components/organisms/HillScene';
import { Signpost } from '../components/Signpost';

/** React Router zählt die Seiten im Verlauf mit. Bei 0 gibt es keine vorige. */
const hasPreviousPage = () => ((window.history.state as { idx?: number } | null)?.idx ?? 0) > 0;

/** 404: nie eine Sackgasse. */
export function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <section className="fh-lost">
      <HillScene />
      <div>
        <DoorTitle accent="niemand." focus>Hier wohnt</DoorTitle>
        <p className="fh-door-lead">Diese Seite gibt es nicht oder nicht mehr. Der Wegweiser bringt dich weiter.</p>
        <div className="fh-door-actions">
          <Button className="fh-door-cta" component={Link} to="/" variant="contained" startIcon={<HomeOutlined />}>Zur Übersicht</Button>
          {hasPreviousPage() && <Button className="fh-door-quiet" startIcon={<ChevronLeftRounded />} onClick={() => navigate(-1)}>Zurück</Button>}
        </div>
      </div>
      <Signpost />
    </section>
  );
}
