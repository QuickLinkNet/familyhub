import { useSyncExternalStore } from 'react';
import { isOffline } from '../../../services/quickRequest';
import { errorMessage } from '../../../utils/errorMessage';
import { callsApi } from '../api/callsApi';
import { createCallCenter } from '../engine/callCenter';
import { createCallLink } from '../engine/callLink';
import { closeMedia, openCallCamera, openCallMedia } from '../engine/callMedia';
import { createCallTones } from '../engine/callTones';

const cameraKey = 'familyhub.call-camera';

/** Die eine Zentrale der App. */
export const callCenter = createCallCenter({
  device: Array.from(crypto.getRandomValues(new Uint8Array(12)), byte => byte.toString(16).padStart(2, '0')).join(''),
  api: callsApi,
  openMedia: openCallMedia,
  openCamera: openCallCamera,
  closeMedia,
  createLink: createCallLink,
  tones: createCallTones(),
  refusal: error => (isOffline(error) ? null : errorMessage(error, 'Der Anruf hat nicht geklappt.')),
  now: Date.now,
  cameraWish: {
    get: () => { try { return localStorage.getItem(cameraKey) !== 'off'; } catch { return true; } },
    set: on => { try { localStorage.setItem(cameraKey, on ? 'on' : 'off'); } catch { /* Gilt dann nur für diesen Anruf. */ } },
  },
});

export const useCallState = () => useSyncExternalStore(callCenter.subscribe, callCenter.get);
