import * as THREE from 'three';

/** Feste Farben der Bahn. Was sich mit der Tageszeit ändert, steht in `mood.ts`. */
export const C = {
  roughDark: '#3f8f3a', rough: '#5bb043', roughLight: '#86cc4c',
  fairwayA: '#93d84f', fairwayB: '#7dca46', greenA: '#b6ec6a', greenB: '#a3e25c', fringe: '#6fc044',
  sand: '#fbe6b4', sandDark: '#e6c484', wetSand: '#d9b67a', rock: '#a08a72',
} as const;

export const col = (hex: string) => new THREE.Color(hex);
