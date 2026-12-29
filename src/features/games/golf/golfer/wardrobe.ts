import { LOOKS } from './looks.ts';
import type { Look, Who } from './looks.ts';

/** Verkleiden: Hut, Kleidung und Ballschweif. Alles nur fürs Auge, kein Teil macht einen Schlag besser. */
export type Slot = 'hat' | 'outfit' | 'trail';
export type Wear = Partial<Record<Slot, string>>;
export interface Glow { color: string; core: string }
export interface Piece { slot: Slot; name: string; /** Farben für das Bild im Laden */ tones: [string, string]; dress?: Partial<Look>; glow?: Glow }

/** Preise stehen auf dem Server (api/services/GolfCatalog.php), dort müssen dieselben Namen stehen. */
export const PIECES: Record<string, Piece> = {
  strohhut: { slot: 'hat', name: 'Strohhut', tones: ['#e2b45c', '#ffe3a0'], dress: { hat: 'bucket', hatTone: ['#e2b45c', '#ffe3a0'] } },
  partyhut: { slot: 'hat', name: 'Partyhut', tones: ['#ff5d8a', '#ffd23e'], dress: { hat: 'party', hatTone: ['#ff5d8a', '#ffd23e'] } },
  hasenohren: { slot: 'hat', name: 'Hasenohren', tones: ['#ffffff', '#ffb3cb'], dress: { hat: 'ears', hatTone: ['#ffffff', '#ffb3cb'] } },
  krone: { slot: 'hat', name: 'Goldkrone', tones: ['#ffcf2e', '#fff0a8'], dress: { hat: 'crown', hatTone: ['#f0a81c', '#ffe36b'] } },
  erdbeere: { slot: 'outfit', name: 'Erdbeere', tones: ['#ff3d5a', '#7be05f'], dress: { top: ['#e42b48', '#ff6b7d'], trim: '#7be05f', bottom: ['#4fae45', '#83dc6c'], shoes: '#ff3d5a' } },
  ozean: { slot: 'outfit', name: 'Ozean', tones: ['#1f8fe0', '#9fe8ff'], dress: { top: ['#1673c4', '#4fb8f5'], trim: '#d5f6ff', bottom: ['#0f4f94', '#2a7fcb'], shoes: '#9fe8ff' } },
  sonnenaufgang: { slot: 'outfit', name: 'Morgenrot', tones: ['#ff8a3c', '#ff6fb5'], dress: { top: ['#ff6fb5', '#ffb14d'], trim: '#fff3dd', bottom: ['#c94f8c', '#ff8fae'], shoes: '#ffd23e' } },
  nachthimmel: { slot: 'outfit', name: 'Nachthimmel', tones: ['#2b2f6b', '#ffd23e'], dress: { top: ['#20245a', '#474fae'], trim: '#ffd23e', bottom: ['#15183f', '#2f3582'], shoes: '#ffd23e' } },
  feuer: { slot: 'trail', name: 'Feuerball', tones: ['#ff4a1c', '#ffd23e'], glow: { color: '#ff4a1c', core: '#ffe36b' } },
  eis: { slot: 'trail', name: 'Eisball', tones: ['#38bdf8', '#e6fbff'], glow: { color: '#22b0ff', core: '#eafcff' } },
  bluete: { slot: 'trail', name: 'Blütenzauber', tones: ['#ff6fb5', '#fff0f7'], glow: { color: '#ff5aa9', core: '#ffe3f0' } },
  sternenstaub: { slot: 'trail', name: 'Sternenstaub', tones: ['#7a4fff', '#e5d8ff'], glow: { color: '#7a4fff', core: '#f0e8ff' } },
};
export const SLOTS: Record<Slot, string> = { hat: 'Hüte', outfit: 'Kleidung', trail: 'Ballschweif' };
export const PLAIN: Glow = { color: '#ffcf2e', core: '#ffffff' };

const worn = (wear: Wear, slot: Slot): Piece | undefined => { const piece = PIECES[wear[slot] ?? '']; return piece?.slot === slot ? piece : undefined; };
/** Die Figur in ihren Sachen. `key` ist für jede Verkleidung ein anderer. */
export function dressed(who: Who, wear: Wear = {}): Look {
  const { hat, outfit } = wear;
  return { ...LOOKS[who], ...worn(wear, 'outfit')?.dress, ...worn(wear, 'hat')?.dress, key: [who, hat, outfit].filter(Boolean).join(' ') };
}
export const glowOf = (wear: Wear = {}): Glow => worn(wear, 'trail')?.glow ?? PLAIN;
