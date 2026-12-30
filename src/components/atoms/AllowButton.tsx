import { createElement, useEffect, useRef } from 'react';
import { allowElements, type MediaPart } from '../../utils/mediaAccess';

/** Was der Browser über seinen Knopf hergibt. TypeScript kennt ihn noch nicht. */
type AllowElement = HTMLElement & { stream?: MediaStream | null; track?: MediaStreamTrack | null };

interface AllowButtonProps {
  part: MediaPart;
  onAllowed: () => void;
  onRefused: () => void;
}

/** „Mikrofon und Kamera verwenden“: Den Text schreibt der Browser selbst, dafür fragt er auch nach einem früheren „Nein“ direkt nach. */
export function AllowButton({ part, onAllowed, onRefused }: AllowButtonProps) {
  const element = useRef<AllowElement>(null);
  const answer = useRef({ onAllowed, onRefused });
  useEffect(() => { answer.current = { onAllowed, onRefused }; });
  useEffect(() => {
    const button = element.current;
    if (!button) return undefined;
    const given = () => {
      // Es geht nur um die Erlaubnis. Wer sie braucht, öffnet Ton und Bild danach selbst.
      for (const track of button.stream?.getTracks() ?? [button.track]) track?.stop();
      answer.current.onAllowed();
    };
    const refused = () => answer.current.onRefused();
    const { given: event } = allowElements[part];
    button.addEventListener(event, given);
    button.addEventListener('cancel', refused);
    button.addEventListener('error', refused);
    return () => { button.removeEventListener(event, given); button.removeEventListener('cancel', refused); button.removeEventListener('error', refused); };
  }, [part]);
  return createElement(allowElements[part].tag, { ref: element, className: 'fh-allow-button', lang: 'de' });
}
