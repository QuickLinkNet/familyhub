import { CheckRounded, PhotoCameraOutlined, ShoppingCartOutlined } from '@mui/icons-material';
import { Button } from '@mui/material';
import { Link } from 'react-router-dom';
import { BarcodeIcon } from '../../../components/atoms/BarcodeIcon';
import { deviceKind } from '../../../utils/device';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { OpenFoodFactsNote } from '../../scanner/components/OpenFoodFactsNote';
import { ConnectPhoneButton } from './ConnectPhoneButton';
import { GuideIcon, GuideSteps } from './GuideSteps';
import { TestCodeCard } from './TestCodeCard';

/** „Leer? Piep!“ in drei Schritten. Am Handy selbst genügt die nächste Packung, am Computer hilft der Probe-Code. */
export function ScannerGuide() {
  const { isAdult } = useCurrentUser();
  const isPhone = deviceKind() !== 'desktop';
  return (
    <section className="fh-glass fh-guide-card" aria-labelledby="guide-scanner">
      <h2 id="guide-scanner"><BarcodeIcon /> Leer? Piep!</h2>
      <GuideSteps steps={[
        isPhone
          ? { title: 'FamilyHub am Handy öffnen', text: 'Geschafft, du bist schon da.', aside: <GuideIcon><CheckRounded /></GuideIcon> }
          : { title: 'FamilyHub am Handy öffnen', text: 'Schon verbunden? Dann weiter mit 2.', aside: isAdult && <ConnectPhoneButton /> },
        { title: 'Einkauf, dann „Scannen“ antippen', text: 'Beim ersten Mal fragt das Handy nach der Kamera: Erlauben.', aside: isPhone ? <Button className="fh-guide-button" component={Link} to="/shopping" startIcon={<ShoppingCartOutlined />}>Einkauf</Button> : <GuideIcon><PhotoCameraOutlined /></GuideIcon> },
        isPhone
          ? { title: 'Erste Packung scannen', text: 'Nimm, was gerade in der Nähe steht.', aside: <GuideIcon><BarcodeIcon /></GuideIcon> }
          : { title: 'Probe-Code scannen', text: 'Halte das Handy auf den Code hier unten.', aside: <GuideIcon><BarcodeIcon /></GuideIcon> },
      ]} />
      <OpenFoodFactsNote />
      {!isPhone && <TestCodeCard />}
    </section>
  );
}
