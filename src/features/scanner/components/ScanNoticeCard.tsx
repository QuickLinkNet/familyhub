import { CheckRounded, UndoRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import type { ScanNotice } from '../utils/notice';
import { ProductPicture } from './ProductPicture';

/** Was gerade gepiept hat, mit Bild. */
export function ScanNoticeCard({ notice, onUndo }: { notice: ScanNotice; onUndo: (notice: ScanNotice) => void }) {
  const { product, tone, title, detail, text, undo } = notice;
  return (
    <div className={`fh-scan-notice is-${tone}`} role="status">
      <ProductPicture product={product} category={product?.category ?? 'OTHER'} />
      <div>
        <h2>{title}</h2>
        {detail && <p>{detail}</p>}
        <p className="fh-scan-notice-text">{tone === 'good' && <CheckRounded />}{text}</p>
      </div>
      {undo && <Button startIcon={<UndoRounded />} onClick={() => onUndo(notice)} aria-label={`${title} rückgängig machen`}>Rückgängig</Button>}
    </div>
  );
}
