import { AutoAwesomeOutlined, ContentCopyRounded, LinkRounded, OpenInNewRounded, SearchRounded, ShareOutlined } from '@mui/icons-material';
import { useState } from 'react';
import { MagnetIcon } from '../../../components/atoms/MagnetIcon';
import { ChoiceChips } from '../../../components/molecules/ChoiceChips';
import { deviceKind } from '../../../utils/device';
import { recipeSites } from '../data/recipeSites';
import { GuideIcon, GuideSteps, type GuideStep } from './GuideSteps';

type Way = 'share' | 'copy';

const find: GuideStep = { title: 'Rezept im Browser öffnen', text: 'Egal wo du es gefunden hast.', aside: <GuideIcon><SearchRounded /></GuideIcon> };
const steps: Record<Way, GuideStep[]> = {
  share: [
    find,
    { title: '„Teilen“ antippen', text: 'Steht im Menü des Browsers.', aside: <GuideIcon><ShareOutlined /></GuideIcon> },
    { title: 'FamilyHub antippen, fertig', text: 'Dafür muss FamilyHub als App auf dem Handy liegen.', aside: <GuideIcon><img src={`${import.meta.env.BASE_URL}atelier/logo-mark.svg`} alt="" /></GuideIcon> },
  ],
  copy: [
    find,
    { title: 'Link kopieren', text: 'Oben aus der Adresszeile, oder über „Teilen“ und „Kopieren“.', aside: <GuideIcon><ContentCopyRounded /></GuideIcon> },
    { title: 'Im Essensplan einfügen, fertig', text: 'Dort auf „Rezept fangen“ tippen und den Link einfügen.', aside: <GuideIcon><LinkRounded /></GuideIcon> },
  ],
};

/** Der Rezept-Magnet in drei Schritten, passend zum Gerät, dazu geprüfte Seiten zum Ausprobieren. */
export function MagnetGuide() {
  const [way, setWay] = useState<Way>(() => (deviceKind() === 'android' ? 'share' : 'copy'));
  return (
    <section className="fh-glass fh-guide-card" aria-labelledby="guide-magnet">
      <h2 id="guide-magnet"><MagnetIcon /> Rezept-Magnet</h2>
      <ChoiceChips className="fh-guide-switch" label="Welches Gerät?" value={way} onChange={setWay} options={[{ value: 'share', label: 'Android' }, { value: 'copy', label: 'iPhone und Computer' }]} />
      <GuideSteps steps={steps[way]} />
      <div className="fh-guide-try">
        <h3>Gleich ausprobieren</h3>
        <p>Auf diesen Seiten getestet:</p>
        <ul>{recipeSites.map(site => <li key={site}><a href={`https://www.${site}`} target="_blank" rel="noreferrer">{site}<OpenInNewRounded /></a></li>)}</ul>
        <p className="fh-guide-hint"><AutoAwesomeOutlined /><span>Eine Seite klappt nicht? Zutaten kopieren und <b>als Text einfügen.</b></span></p>
      </div>
    </section>
  );
}
