import { CheckRounded } from '@mui/icons-material';
import { Box } from '@mui/material';
import { PageHeading } from '../../../components/molecules/PageHeading';
import { MagnetGuide } from '../components/MagnetGuide';
import { ScannerGuide } from '../components/ScannerGuide';

const promises = ['Kostenlos', 'Kein Konto', 'Kein Schlüssel'];

/** Anleitung für Scanner und Rezept-Magnet, zum Mitmachen statt zum Lesen. */
export function StartGuidePage() {
  return (
    <Box className="fh-guide">
      <PageHeading eyebrow="Hilfe, so geht’s" title="In einer Minute" accent="startklar" titleMobile="Gleich" toolbar={<ul className="fh-guide-promises">{promises.map(promise => <li key={promise}><CheckRounded />{promise}</li>)}</ul>} />
      <div className="fh-guide-cards"><ScannerGuide /><MagnetGuide /></div>
    </Box>
  );
}
