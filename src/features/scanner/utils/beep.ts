let context: AudioContext | null = null;

/** Handys erlauben Töne erst nach einem Tipp, deshalb beim Öffnen des Scanners aufrufen. */
export function wakeBeep() {
  try {
    context ??= new AudioContext();
    if (context.state === 'suspended') void context.resume();
  } catch { /* Ohne Ton bleibt die Karte. */ }
}

/** Der Kassenton, dazu ein kurzes Vibrieren. Tiefer, wenn etwas zu tun ist. */
export function beep(tone: 'found' | 'ask' = 'found') {
  try { navigator.vibrate?.(tone === 'found' ? 60 : [40, 60, 40]); } catch { /* Nicht jedes Gerät vibriert. */ }
  if (!context || context.state !== 'running') return;
  const now = context.currentTime;
  const gain = context.createGain();
  gain.connect(context.destination);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.16, now + 0.01);
  gain.gain.setValueAtTime(0.16, now + 0.09);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
  const oscillator = context.createOscillator();
  oscillator.type = 'square';
  oscillator.frequency.value = tone === 'found' ? 1960 : 620;
  oscillator.connect(gain);
  oscillator.start(now);
  oscillator.stop(now + 0.16);
}
