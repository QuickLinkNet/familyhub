/** Kamera oder Mikrofon wurde nicht erlaubt. Alles andere heißt: fehlt oder ist gerade belegt. */
export const isMediaRefused = (cause: unknown) => cause instanceof DOMException && ['NotAllowedError', 'SecurityError'].includes(cause.name);

export type MediaProblem = 'denied' | 'missing';

/** Was erlaubt werden soll. Mit dem Mikrofon fragt der Browser gleich nach der Kamera. */
export type MediaPart = 'Kamera' | 'Mikrofon';

/** Eigene Knöpfe des Browsers. Nur sie dürfen nach einem „Nein“ noch einmal fragen (Chrome ab 151, Kamera allein ab 152). */
export const allowElements = {
  Mikrofon: { tag: 'usermedia', type: 'HTMLUserMediaElement', given: 'stream' },
  Kamera: { tag: 'camera', type: 'HTMLCameraElement', given: 'track' },
} as const;

export const canAskAgain = (part: MediaPart) => allowElements[part].type in window;
