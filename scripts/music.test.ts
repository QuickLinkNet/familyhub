import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createMusicPlayer, type PlayerSong } from '../src/features/music/player/musicPlayer.ts';
import { songProblem } from '../src/features/music/utils/songFiles.ts';
import { countSongs, formatTime, songLook } from '../src/features/music/utils/songText.ts';

const song = (id: string, duration: number | null = 60): PlayerSong => ({ id, title: `Lied ${id}`, duration, hasCover: false });
const songs = [song('a'), song('b'), song('c', null)];

/** Ein Tonausgang ohne Ton: merkt sich, was der Spieler verlangt. */
class FakeAudio {
  src = ''; currentTime = 0; duration = NaN; preload = ''; paused = true; blocked: Error | null = null;
  private handlers = new Map<string, () => void>();
  addEventListener(name: string, handler: unknown) { this.handlers.set(name, handler as () => void); }
  fire(name: string) { this.handlers.get(name)?.(); }
  async play() { if (this.blocked) throw this.blocked; this.paused = false; this.fire('playing'); }
  pause() { if (!this.paused) { this.paused = true; this.fire('pause'); } }
  load() { /* nichts zu laden */ }
  removeAttribute() { this.src = ''; }
  at(seconds: number) { this.currentTime = seconds; this.fire('timeupdate'); }
  finish() { this.paused = true; this.fire('pause'); this.fire('ended'); }
}

function setup() {
  const audio = new FakeAudio();
  let created = 0;
  const player = createMusicPlayer(() => { created += 1; return audio as unknown as HTMLAudioElement; }, id => `/songs/${id}/audio`);
  return { audio, player, created: () => created, now: () => player.get().current?.id };
}

test('spielt ein Lied und danach das nächste, am Ende der Liste ist Schluss', () => {
  const { audio, player, now, created } = setup();
  assert.equal(created(), 0);
  player.play(songs, 'b');
  assert.equal(audio.src, '/songs/b/audio');
  assert.equal(player.get().playing, true);
  audio.finish();
  assert.equal(now(), 'c');
  assert.equal(player.get().playing, true);
  audio.finish();
  assert.equal(now(), 'c');
  assert.equal(player.get().playing, false);
  assert.equal(created(), 1);
});

test('derselbe Tipp hält an und spielt weiter, ohne von vorn anzufangen', () => {
  const { audio, player } = setup();
  player.play(songs, 'a');
  audio.at(20);
  player.play(songs, 'a');
  assert.equal(player.get().playing, false);
  player.play(songs, 'a');
  assert.equal(player.get().playing, true);
  assert.equal(audio.currentTime, 20);
});

test('Zurück springt erst an den Anfang, dann zum vorigen Lied', () => {
  const { audio, player, now } = setup();
  player.play(songs, 'b');
  audio.at(10);
  player.previous();
  assert.equal(now(), 'b');
  assert.equal(audio.currentTime, 0);
  player.previous();
  assert.equal(now(), 'a');
  player.previous();
  assert.equal(now(), 'c');
  player.next();
  assert.equal(now(), 'a');
});

test('„Immer wieder“ bleibt beim Lied', () => {
  const { audio, player, now } = setup();
  player.play(songs, 'a');
  player.toggleRepeat();
  audio.at(60);
  audio.finish();
  assert.equal(now(), 'a');
  assert.equal(audio.currentTime, 0);
  assert.equal(player.get().playing, true);
});

test('springt nie vor den Anfang oder hinter das Ende', () => {
  const { audio, player } = setup();
  player.seek(5);
  player.play(songs, 'a');
  player.seek(500);
  assert.equal(audio.currentTime, 60);
  player.seek(-3);
  assert.equal(audio.currentTime, 0);
});

test('Fehler: der nächste Tipp versucht es neu, ein Abbruch beim Wechseln zählt nicht', async () => {
  const { audio, player } = setup();
  player.play(songs, 'a');
  audio.fire('error');
  assert.equal(player.get().failed, true);
  player.toggle();
  assert.equal(player.get().failed, false);
  assert.equal(player.get().playing, true);
  audio.blocked = Object.assign(new Error('gewechselt'), { name: 'AbortError' });
  player.next();
  await Promise.resolve();
  assert.equal(player.get().playing, true);
  audio.blocked = Object.assign(new Error('verboten'), { name: 'NotAllowedError' });
  player.next();
  await new Promise(resolve => setTimeout(resolve));
  assert.equal(player.get().playing, false);
});

test('Ausmachen leert den Spieler, „Immer wieder“ bleibt eingestellt', () => {
  const { audio, player } = setup();
  player.toggleRepeat();
  player.play(songs, 'a');
  player.stop();
  assert.deepEqual(player.get(), { queue: [], current: null, playing: false, position: 0, length: 0, repeat: true, failed: false });
  assert.equal(audio.paused, true);
  audio.fire('error');
  assert.equal(player.get().failed, false);
});

test('neue Titel kommen an, ein gelöschtes Lied hört auf', () => {
  const { audio, player } = setup();
  player.play(songs, 'a');
  player.refresh([{ ...songs[0], title: 'Neu' }, songs[2]]);
  assert.equal(player.get().current?.title, 'Neu');
  assert.deepEqual(player.get().queue.map(entry => entry.id), ['a', 'c']);
  player.refresh([songs[2]]);
  assert.equal(player.get().current, null);
  assert.equal(audio.paused, true);
});

test('Dateien, Zeiten und Bilder', () => {
  assert.equal(songProblem({ name: 'Mein Lied.MP3', size: 5_000_000 }), null);
  assert.equal(songProblem({ name: 'Mein Lied.m4a', size: 5_000_000 }), null);
  assert.match(songProblem({ name: 'Bild.png', size: 10 }) ?? '', /MP3/);
  assert.match(songProblem({ name: 'ohne', size: 10 }) ?? '', /MP3/);
  assert.match(songProblem({ name: 'lang.wav', size: 65 * 1024 * 1024 }) ?? '', /64 MB/);
  assert.deepEqual([0, 9.9, 95, 600, -1].map(formatTime), ['0:00', '0:09', '1:35', '10:00', '0:00']);
  assert.deepEqual([countSongs(1), countSongs(0), countSongs(7)], ['1 Lied', '0 Lieder', '7 Lieder']);
  assert.deepEqual(songLook('abc'), songLook('abc'));
  assert.ok(songLook('xyz').emoji);
});
