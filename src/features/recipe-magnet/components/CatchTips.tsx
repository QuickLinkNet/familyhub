import { ContentPasteRounded, IosShareRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { ContextHelpLink } from '../../../components/atoms/ContextHelpLink';

/** Solange noch nichts im Feld steht: So kommt der Link hierher. */
export function CatchTips({ onText }: { onText: () => void }) {
  return (
    <div className="fh-catch-tips">
      <ul>
        <li><IosShareRounded /><span><b>Android</b>Im Browser auf „Teilen“, dann FamilyHub</span></li>
        <li><ContentPasteRounded /><span><b>iPhone und Computer</b>Link kopieren, hier einfügen</span></li>
      </ul>
      <div>
        <Button type="button" onClick={onText}>Kein Link? Zutaten einfügen</Button>
        <ContextHelpLink topic="recipe-magnet" about="Rezept-Magnet" />
      </div>
    </div>
  );
}
