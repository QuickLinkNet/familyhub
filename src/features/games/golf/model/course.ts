/** Grundbegriffe für jede Bahn. Die Bahnen selbst stehen in `holes/`, gebaut werden sie in `hole.ts`. */
export type P = [number, number];
export interface Spot { x: number; z: number }
export type Ground = 'green' | 'fairway' | 'tee' | 'bunker' | 'rough' | 'beach' | 'water';

/** Jede Bahn beginnt im Ursprung. */
export const TEE: Spot = { x: 0, z: 0 };
/** Loch: so nah und so langsam muss der Ball sein, damit er fällt. */
export const CUP = { radius: 0.28, speed: 2.7 };
export const WATER = 0;
export const atTee = ({ x, z }: Spot) => x === TEE.x && z === TEE.z;
