type Ring = 'incoming' | 'outgoing';

/** Ton, Beginn und Dauer in Sekunden. */
type Note = [frequency: number, at: number, length: number];

const melody: Note[] = [[659, 0, 0.3], [784, 0.16, 0.3], [988, 0.32, 0.34], [784, 0.48, 0.3], [1047, 0.64, 0.6], [659, 1.24, 0.3], [784, 1.4, 0.3], [988, 1.56, 0.34], [784, 1.72, 0.3], [1047, 1.88, 0.7]];
const rings: Record<Ring, { notes: Note[]; everyMs: number; volume: number }> = {
  incoming: { notes: melody, everyMs: 3600, volume: 0.34 },
  outgoing: { notes: [[425, 0, 1]], everyMs: 4000, volume: 0.07 },
};
const cues = { connected: [[784, 0, 0.18], [1175, 0.12, 0.3]], over: [[587, 0, 0.18], [392, 0.14, 0.34]] } satisfies Record<string, Note[]>;

/** Klingeln und kurze Hinweise, im Gerät erzeugt. Vor dem ersten Tippen bleiben manche Browser stumm. */
export function createCallTones() {
  let context: AudioContext | null = null;
  let ringGain: GainNode | null = null;
  let timer: number | undefined;

  const wake = () => {
    try {
      context ??= new AudioContext();
      if (context.state === 'suspended') void context.resume();
    } catch { /* Ohne Ton bleibt das Bild. */ }
    return context;
  };
  const strike = (notes: Note[], volume: number, type: OscillatorType, target: AudioNode) => {
    // Solange der Browser stumm ist, steht seine Uhr. Sonst käme später alles auf einmal.
    if (context?.state !== 'running') return;
    for (const [frequency, at, length] of notes) {
      const start = context.currentTime + 0.02 + at;
      const gain = context.createGain();
      gain.connect(target);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
      const oscillator = context.createOscillator();
      oscillator.type = type;
      oscillator.frequency.value = frequency;
      oscillator.connect(gain);
      oscillator.start(start);
      oscillator.stop(start + length + 0.02);
    }
  };
  const stop = () => {
    window.clearInterval(timer);
    timer = undefined;
    ringGain?.disconnect();
    ringGain = null;
    try { navigator.vibrate?.(0); } catch { /* Nicht jedes Gerät vibriert. */ }
  };

  return {
    ring: (kind: Ring) => {
      stop();
      const { notes, everyMs, volume } = rings[kind];
      const beat = () => {
        const audio = wake();
        if (audio) {
          if (!ringGain) { ringGain = audio.createGain(); ringGain.connect(audio.destination); }
          strike(notes, volume, kind === 'incoming' ? 'triangle' : 'sine', ringGain);
        }
        if (kind === 'incoming') try { navigator.vibrate?.([350, 150, 350]); } catch { /* Nicht jedes Gerät vibriert. */ }
      };
      beat();
      timer = window.setInterval(beat, everyMs);
    },
    cue: (kind: keyof typeof cues) => { const audio = wake(); if (audio) strike(cues[kind], 0.12, 'sine', audio.destination); },
    stop,
  };
}

export type CallTones = ReturnType<typeof createCallTones>;
