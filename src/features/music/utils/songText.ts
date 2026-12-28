/** 95 → „1:35“ */
export function formatTime(seconds: number) {
  const whole = Math.max(0, Math.floor(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

export const countSongs = (count: number) => (count === 1 ? '1 Lied' : `${count} Lieder`);

const pictures = ['🎸', '🎹', '🥁', '🎺', '🪩', '🎤'] as const;

/** Lieder ohne eigenes Bild bekommen immer dasselbe Instrument und dieselbe Farbe. */
export function songLook(id: string) {
  let sum = 0;
  for (const letter of id) sum = (sum * 31 + letter.charCodeAt(0)) % 9973;
  const tone = sum % pictures.length;
  return { tone, emoji: pictures[tone] };
}
