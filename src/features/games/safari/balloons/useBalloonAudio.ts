import { useEffect, useRef, useState } from 'react';

const soundKey = 'familyhub-balloon-effects';
const melodies = {
  pop: [[480, 210, 0, .11], [660, 780, .055, .13]],
  gold: [[523, 523, 0, .12], [659, 659, .07, .16], [880, 880, .14, .2]],
  reveal: [[630, 160, 0, .11], [660, 780, .07, .12], [990, 1170, .15, .16]],
  cheer: [[523, 540, 0, .14], [659, 690, .09, .16], [784, 784, .18, .16], [1047, 1047, .27, .27]],
  splash: [[940, 340, 0, .19], [850, 480, .1, .16], [720, 280, .21, .19]],
  breeze: [[440, 310, 0, .15], [630, 400, .09, .2], [760, 550, .18, .16]],
  bubbles: [[360, 500, 0, .14], [480, 720, .13, .14], [600, 900, .24, .12]],
  boing: [[250, 660, 0, .18], [460, 300, .18, .21], [300, 490, .42, .14]],
  wheels: [[160, 260, 0, .16], [220, 320, .12, .16], [280, 540, .24, .15]],
  whirr: [[200, 680, 0, .25], [440, 950, .15, .31], [765, 1040, .38, .2]],
  drums: [[260, 75, 0, .13], [305, 95, .18, .12], [315, 85, .3, .15], [440, 180, .48, .16]]
} as const;

export function useBalloonAudio() {
  const context = useRef<AudioContext | null>(null);
  const [enabled, setEnabled] = useState(() => {
    try { return window.localStorage.getItem(soundKey) !== 'off'; } catch { return true; }
  });

  useEffect(() => () => {
    void context.current?.close().catch(() => undefined);
    context.current = null;
  }, []);

  function play(effect: keyof typeof melodies, audible = enabled) {
    if (!audible || !window.AudioContext) return;
    try {
      const audio = context.current ??= new window.AudioContext();
      if (audio.state === 'suspended') void audio.resume().catch(() => undefined);
      for (const [pitch, endPitch, offset, duration] of melodies[effect]) {
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();
        const start = audio.currentTime + offset;
        oscillator.frequency.setValueAtTime(pitch, start);
        oscillator.frequency.exponentialRampToValueAtTime(endPitch, start + duration);
        gain.gain.setValueAtTime(.001, start);
        gain.gain.exponentialRampToValueAtTime(.15, start + .009);
        gain.gain.exponentialRampToValueAtTime(.001, start + duration);
        oscillator.connect(gain).connect(audio.destination);
        oscillator.start(start);
        oscillator.stop(start + duration);
      }
    } catch { /* Ton ist optional, auch wenn Web Audio blockiert ist. */ }
  }

  function toggle() {
    const next = !enabled;
    setEnabled(next);
    try { window.localStorage.setItem(soundKey, next ? 'on' : 'off'); } catch { /* Gilt für diese Runde. */ }
    if (next) play('pop', true);
  }

  return { enabled, play, toggle };
}
