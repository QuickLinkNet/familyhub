import type { Song } from '../types/song';

export type PlayerSong = Pick<Song, 'id' | 'title' | 'duration' | 'hasCover'>;

export interface PlayerState {
  /** Die Reihenfolge, in der es weitergeht. */
  queue: readonly PlayerSong[];
  current: PlayerSong | null;
  playing: boolean;
  /** Sekunden */
  position: number;
  length: number;
  /** Dasselbe Lied immer wieder. */
  repeat: boolean;
  failed: boolean;
}

type PlayerAudio = Pick<HTMLAudioElement, 'play' | 'pause' | 'load' | 'addEventListener' | 'removeAttribute'> & Pick<HTMLAudioElement, 'src' | 'currentTime' | 'duration' | 'preload'>;

const silence: PlayerState = { queue: [], current: null, playing: false, position: 0, length: 0, repeat: false, failed: false };
/** Ab hier springt „Zurück“ an den Anfang des Liedes statt zum vorigen. */
const restartAfter = 3;

/** Der Musikspieler. Er lebt außerhalb der Seiten, damit die Musik beim Blättern weiterläuft. */
export function createMusicPlayer(createAudio: () => PlayerAudio, urlOf: (id: string) => string) {
  let state = silence;
  let audio: PlayerAudio | null = null;
  const listeners = new Set<() => void>();

  const set = (change: Partial<PlayerState>) => {
    state = { ...state, ...change };
    for (const listener of listeners) listener();
  };

  function start() {
    set({ failed: false });
    // Beim schnellen Wechseln bricht der Browser den ersten Start ab, das ist kein Fehler.
    audio?.play().catch((error: unknown) => { if ((error as Error)?.name !== 'AbortError') set({ playing: false }); });
  }

  function open(song: PlayerSong) {
    if (!audio) {
      audio = createAudio();
      audio.preload = 'auto';
      const player = audio;
      player.addEventListener('playing', () => set({ playing: true, failed: false }));
      player.addEventListener('pause', () => set({ playing: false }));
      player.addEventListener('timeupdate', () => { if (state.current) set({ position: player.currentTime }); });
      player.addEventListener('durationchange', () => { if (Number.isFinite(player.duration)) set({ length: player.duration }); });
      player.addEventListener('ended', ended);
      player.addEventListener('error', () => { if (state.current) set({ playing: false, failed: true }); });
    }
    set({ current: song, position: 0, length: song.duration ?? 0, playing: true, failed: false });
    audio.src = urlOf(song.id);
    start();
  }

  const neighbour = (step: 1 | -1) => {
    const { queue, current } = state;
    const at = queue.findIndex(song => song.id === current?.id);
    return queue[(at + step + queue.length) % queue.length];
  };

  function seek(seconds: number) {
    if (!audio || !state.current) return;
    audio.currentTime = Math.min(Math.max(0, seconds), state.length || seconds);
    set({ position: audio.currentTime });
  }

  function ended() {
    const { queue, current, repeat } = state;
    if (repeat) { seek(0); start(); return; }
    if (queue.at(-1)?.id === current?.id) { seek(0); set({ playing: false }); return; }
    open(neighbour(1));
  }

  function stop() {
    if (audio && state.current) {
      set({ ...silence, repeat: state.repeat });
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
  }

  function toggle() {
    if (!state.current) return;
    if (state.failed) open(state.current);
    else if (state.playing) audio?.pause();
    else start();
  }

  return {
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    get: () => state,
    /** Spielt ein Lied, danach geht es in der Liste weiter. Dasselbe Lied noch einmal hält es an oder setzt es fort. */
    play(queue: readonly PlayerSong[], id: string) {
      const song = queue.find(entry => entry.id === id);
      if (!song) return;
      set({ queue });
      if (state.current?.id === id && !state.failed) toggle();
      else open(song);
    },
    toggle,
    pause() { if (state.playing) audio?.pause(); },
    next() { if (state.current) open(neighbour(1)); },
    previous() {
      if (!state.current) return;
      if (state.position > restartAfter) seek(0);
      else open(neighbour(-1));
    },
    seek,
    toggleRepeat: () => set({ repeat: !state.repeat }),
    stop,
    /** Übernimmt neue Titel. Ein gelöschtes Lied hört auf. */
    refresh(songs: readonly PlayerSong[]) {
      if (!state.current) return;
      const known = new Map(songs.map(song => [song.id, song]));
      const current = known.get(state.current.id);
      if (!current) { stop(); return; }
      set({ current, queue: state.queue.flatMap(song => known.get(song.id) ?? []) });
    }
  };
}
