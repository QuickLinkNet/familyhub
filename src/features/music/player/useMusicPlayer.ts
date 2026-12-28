import { useSyncExternalStore } from 'react';
import { songAudioUrl } from '../api/musicApi';
import { createMusicPlayer } from './musicPlayer';

/** Der eine Spieler der App. */
export const musicPlayer = createMusicPlayer(() => new Audio(), songAudioUrl);

export const useMusicPlayer = () => useSyncExternalStore(musicPlayer.subscribe, musicPlayer.get);
