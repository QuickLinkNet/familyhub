import voiceLines from './voiceLines.json';
import { safariAssets } from './safariData';

type VoiceKey = keyof typeof voiceLines;
let playing: HTMLAudioElement | null = null;
let generation = 0;

export function stopSafariVoice() {
  generation++;
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  playing?.pause();
  playing = null;
}

export function voiceText(id: string) {
  return voiceLines[id as VoiceKey] ?? '';
}

/** Prefer a German device voice. The bundled audio remains available offline. */
export function speakSafari(...ids: string[]) {
  stopSafariVoice();
  const turn = generation;
  const play = (index: number) => {
    if (turn !== generation) return;
    const id = ids[index];
    const text = voiceText(id);
    if (!text) return;
    const fallback = () => {
      if (turn !== generation) return;
      const audio = new Audio(`${safariAssets}voice/${id}.mp3`);
      playing = audio;
      audio.onended = () => play(index + 1);
      void audio.play().catch(() => undefined);
    };
    if ('speechSynthesis' in window) {
      const german = window.speechSynthesis.getVoices().filter(voice => voice.lang.toLowerCase().startsWith('de'));
      const voice = german.find(entry => entry.localService) ?? german[0];
      if (voice) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.voice = voice;
        utterance.lang = 'de-DE';
        utterance.rate = 0.9;
        utterance.pitch = 1.12;
        utterance.onend = () => play(index + 1);
        utterance.onerror = fallback;
        window.speechSynthesis.speak(utterance);
        return;
      }
    }
    fallback();
  };
  play(0);
}
