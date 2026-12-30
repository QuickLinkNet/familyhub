import { isMediaRefused, type MediaProblem } from '../../../utils/mediaAccess';

export type Facing = 'user' | 'environment';

/** Eigenes Mikrofon und, wenn gewünscht, die Kamera. */
export interface CallMedia {
  stream: MediaStream;
  audio: MediaStreamTrack;
  video: MediaStreamTrack | null;
}

const audioWish: MediaTrackConstraints = { echoCancellation: true, noiseSuppression: true, autoGainControl: true };
const videoWish = (facing: Facing): MediaTrackConstraints => ({ facingMode: { ideal: facing }, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 24, max: 30 } });

/** Ohne Kamera geht es mit Ton weiter, ohne Mikrofon nicht. */
export async function openCallMedia(withCamera: boolean): Promise<CallMedia | MediaProblem> {
  if (!navigator.mediaDevices?.getUserMedia) return 'missing';
  const open = async (video: boolean): Promise<CallMedia> => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: audioWish, video: video && videoWish('user') });
    return { stream, audio: stream.getAudioTracks()[0], video: stream.getVideoTracks()[0] ?? null };
  };
  try {
    return await open(withCamera).catch((cause: unknown) => { if (withCamera) return open(false); throw cause; });
  } catch (cause) { return isMediaRefused(cause) ? 'denied' : 'missing'; }
}

export async function openCallCamera(facing: Facing): Promise<MediaStreamTrack | null> {
  try { return (await navigator.mediaDevices.getUserMedia({ video: videoWish(facing) })).getVideoTracks()[0] ?? null; }
  catch { return null; }
}

export const closeMedia = (media: CallMedia | null) => media?.stream.getTracks().forEach(track => track.stop());
