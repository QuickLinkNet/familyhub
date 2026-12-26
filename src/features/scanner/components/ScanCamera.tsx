import { BoltRounded, FlashOffRounded, ShoppingCartOutlined } from '@mui/icons-material';
import { IconButton } from '@mui/material';
import { useEffect, useState } from 'react';
import { BarcodeIcon } from '../../../components/atoms/BarcodeIcon';
import { ChoiceChips } from '../../../components/molecules/ChoiceChips';
import type { ShoppingList } from '../../shopping/types/shopping';
import { useBarcodeReader } from '../hooks/useBarcodeReader';
import { useCamera } from '../hooks/useCamera';
import type { ScanSession } from '../hooks/useScanSession';
import { CameraBlocked } from './CameraBlocked';
import { CodeField } from './CodeField';
import { ScanFrame } from './ScanFrame';
import { ScanNoticeCard } from './ScanNoticeCard';
import { ScanTray } from './ScanTray';

/** Nach dieser Zeit ohne Treffer bietet FamilyHub das Eintippen an. */
const patienceMs = 12_000;

interface ScanCameraProps {
  session: ScanSession;
  lists: ShoppingList[];
  list: ShoppingList;
  onList: (id: string) => void;
  onDone: () => void;
}

/** Durch die Kamera schauen, ein Produkt nach dem anderen. */
export function ScanCamera({ session, lists, list, onList, onDone }: ScanCameraProps) {
  const camera = useCamera();
  const [isStuck, setIsStuck] = useState(false);
  const reader = useBarcodeReader(camera.video, camera.state === 'live', session.report);
  const { notice, mode } = session;
  const blocked = reader.hasFailed ? 'failed' : camera.state === 'denied' || camera.state === 'missing' ? camera.state : null;
  useEffect(() => {
    setIsStuck(false);
    const timer = window.setTimeout(() => setIsStuck(true), patienceMs);
    return () => window.clearTimeout(timer);
  }, [notice]);
  return (
    <>
      <video ref={camera.video} className="fh-scan-video" muted playsInline autoPlay aria-hidden="true" />
      <div className="fh-scan-view">
        <header>
          <h1>Leer? <em>Piep!</em></h1>
          {camera.light.available && <IconButton className={reader.isDark && !camera.light.on ? 'is-wanted' : undefined} aria-label={camera.light.on ? 'Licht ausschalten' : 'Licht einschalten'} aria-pressed={camera.light.on} onClick={() => void camera.toggleLight()}>{camera.light.on ? <FlashOffRounded /> : <BoltRounded />}</IconButton>}
        </header>
        <ChoiceChips className="fh-scan-modes" label="Was möchtest du tun?" value={mode} onChange={session.changeMode} options={[{ value: 'add', label: 'Leer: aufschreiben', icon: <BarcodeIcon /> }, { value: 'check', label: 'Im Laden: abhaken', icon: <ShoppingCartOutlined /> }]} />
        {lists.length > 1 && <ChoiceChips className="fh-scan-lists" scroll label="Auf welche Liste?" value={list.id} onChange={onList} options={lists.map(({ id, icon, name }) => ({ value: id, label: `${icon} ${name}` }))} />}
        <div className="fh-scan-middle">
          {blocked ? <CameraBlocked reason={blocked} onRetry={() => (reader.hasFailed ? window.location.reload() : camera.retry())} /> : (
            <div className="fh-scan-target">
              <ScanFrame />
              {notice && notice.tone !== 'bad' && <em key={notice.id} className="fh-scan-beep" aria-hidden="true">Piep!</em>}
            </div>
          )}
          {(blocked || (isStuck && !notice)) && <CodeField onCode={session.report} />}
        </div>
        {notice && <ScanNoticeCard key={notice.id} notice={notice} onUndo={step => void session.undo(step)} />}
        <ScanTray basket={session.basket} waiting={session.waiting} hint={blocked ? 'Eintippen geht auch' : 'Strichcode in den Rahmen halten'} onDone={onDone} />
      </div>
    </>
  );
}
