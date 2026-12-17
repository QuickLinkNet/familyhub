import type { ReactNode } from 'react';
import { VisibilityOutlined } from '@mui/icons-material';
import { FamilyHubBrand } from '../../../components/atoms/FamilyHubBrand';
import { OpenSourceNotice } from '../../../components/atoms/OpenSourceNotice';
import { DoorPage } from '../../../components/templates/DoorPage';

/** Rahmen für Gäste: Logo, Hinweis „Nur ansehen“, Lizenz. Keine Navigation. */
export function GuestFrame({ tagline, children }: { tagline: string; children: ReactNode }) {
  return (
    <DoorPage guest noIndex className="is-guest">
      <div className="fh-guest">
        <header>
          <FamilyHubBrand markSize={48} tagline={tagline} />
          <p><VisibilityOutlined />Nur ansehen<span>, nichts verändern</span></p>
        </header>
        {children}
        <OpenSourceNotice />
      </div>
    </DoorPage>
  );
}
