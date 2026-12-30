import { useEffect, useRef, useState } from 'react';
import { useDeferredAction } from '../components/molecules/useDeferredAction';
import { shrinkImage } from '../utils/shrinkImage';

interface ChosenPhoto {
  url: string | null;
  /** Neu gewählt und noch nicht hochgeladen. */
  blob: Blob | null;
}

/** Das Foto im Formular: wählen, ersetzen, entfernen mit 5 Sekunden Rückweg. Gespeichert wird es erst mit dem Formular. */
export function usePhotoDraft(savedUrl: string | null, longestSide?: number) {
  const [photo, setPhoto] = useState<ChosenPhoto>({ url: savedUrl, blob: null });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const urls = useRef<string[]>([]);
  useEffect(() => () => urls.current.forEach(url => URL.revokeObjectURL(url)), []);
  const removal = useDeferredAction<ChosenPhoto>({ commit: async () => undefined, restore: setPhoto, onError: () => undefined });

  const choose = async (file: File) => {
    setError(null);
    setBusy(true);
    try {
      const blob = await shrinkImage(file, longestSide);
      const url = URL.createObjectURL(blob);
      urls.current.push(url);
      removal.dismiss();
      setPhoto({ url, blob });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Dieses Bild lässt sich nicht verwenden.');
    } finally {
      setBusy(false);
    }
  };
  return {
    url: photo.url,
    blob: photo.blob,
    /** Das gespeicherte Foto soll weg, ohne dass ein neues kommt. */
    removed: savedUrl !== null && photo.url === null,
    error,
    busy,
    removal,
    choose,
    remove: () => { setError(null); removal.request(photo); setPhoto({ url: null, blob: null }); },
  };
}

export type PhotoDraft = ReturnType<typeof usePhotoDraft>;
