import { useEffect } from 'react';
import { songCoverUrl } from '../api/musicApi';
import { musicPlayer, useMusicPlayer } from './useMusicPlayer';

/** Titel, Bild und Tasten auf dem Sperrbildschirm und an Kopfhörern. */
export function useMediaSession() {
  const { current, playing } = useMusicPlayer();

  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    navigator.mediaSession.metadata = current && new MediaMetadata({
      title: current.title,
      artist: 'FamilyHub',
      artwork: current.hasCover ? [{ src: new URL(songCoverUrl(current.id), window.location.href).href }] : []
    });
  }, [current]);

  useEffect(() => {
    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = !current ? 'none' : playing ? 'playing' : 'paused';
  }, [current, playing]);

  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    const actions: [MediaSessionAction, MediaSessionActionHandler][] = [
      ['play', () => { if (!musicPlayer.get().playing) musicPlayer.toggle(); }],
      ['pause', () => musicPlayer.pause()],
      ['nexttrack', () => musicPlayer.next()],
      ['previoustrack', () => musicPlayer.previous()],
      ['seekto', ({ seekTime }) => { if (seekTime !== undefined) musicPlayer.seek(seekTime); }]
    ];
    for (const [action, handler] of actions) {
      try { navigator.mediaSession.setActionHandler(action, handler); } catch { /* Diese Taste kennt der Browser nicht. */ }
    }
  }, []);
}
