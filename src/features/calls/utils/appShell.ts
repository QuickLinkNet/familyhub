import type { CallState } from '../engine/callCenter';

declare global {
  interface Window {
    /** Ruft die Android-App auf, wenn jemand in ihrer Meldung auf „Annehmen“ tippt. `false`: Hier klingelt es (noch) nicht. */
    familyhubAnswer?: () => boolean;
  }
}

interface Center { get: () => Pick<CallState, 'phase'>; answer: () => void }

export const answerFor = (center: Center) => () => {
  if (center.get().phase !== 'incoming') return false;
  center.answer();
  return true;
};
