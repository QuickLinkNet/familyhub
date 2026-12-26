import { SmartphoneRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useState } from 'react';
import { ConnectPhoneDialog } from '../../companion/components/ConnectPhoneDialog';
import { useFamilyView } from '../../family/hooks/useFamilyView';

const nobody = new Map<string, unknown>();

/** Verbindet ein Handy direkt aus der Anleitung heraus. */
export function ConnectPhoneButton() {
  const view = useFamilyView(nobody);
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button className="fh-guide-button" startIcon={<SmartphoneRounded />} disabled={!view.members.length} onClick={() => setIsOpen(true)}>Handy verbinden</Button>
      {isOpen && <ConnectPhoneDialog members={view.members.filter(view.mayManage)} defaultId={view.user?.id} onClose={() => setIsOpen(false)} />}
    </>
  );
}
