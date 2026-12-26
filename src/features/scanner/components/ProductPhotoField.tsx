import { PhotoCameraOutlined } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { errorMessage } from '../../../utils/errorMessage';
import { photoAccept, shrinkImage } from '../../../utils/shrinkImage';

interface ProductPhotoFieldProps {
  /** Das Bild, das es schon gibt. */
  current: string | null;
  onPhoto: (photo: Blob) => void;
}

/** Die Vorderseite der Packung, einmal fotografiert. */
export function ProductPhotoField({ current, onPhoto }: ProductPhotoFieldProps) {
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  const choose = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    try { const photo = await shrinkImage(file, 900); setPreview(URL.createObjectURL(photo)); onPhoto(photo); }
    catch (cause) { setError(errorMessage(cause, 'Das Foto lässt sich nicht lesen.')); }
  };
  const visible = preview ?? current;
  return (
    <>
      <div className={`fh-product-photo${visible ? ' has-photo' : ''}`}>
        {visible ? <img src={visible} alt="Foto der Packung" /> : <p>Zeig mir die <em>Vorderseite!</em></p>}
        <Button startIcon={<PhotoCameraOutlined />} onClick={() => input.current?.click()}>{visible ? 'Neues Foto' : 'Foto machen'}</Button>
        <input ref={input} hidden type="file" accept={photoAccept} capture="environment" aria-label="Foto der Packung" onChange={event => { void choose(event.target.files?.[0]); event.target.value = ''; }} />
      </div>
      {error && <p className="fh-scan-error" role="alert">{error}</p>}
    </>
  );
}
