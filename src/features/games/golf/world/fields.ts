import * as THREE from 'three';
import { N, readGround } from '../model/ground.ts';
import type { GroundMap } from '../model/ground.ts';
import baked from './baked/muehlenbucht.bin?url';

const half = THREE.DataUtils.toHalfFloat;

/** Der Boden aus dem Modell, dazu die Texturen, aus denen ihn die Grafikkarte zeichnet. */
export interface Fields extends GroundMap {
  shape: THREE.DataTexture;
  relief: THREE.DataTexture;
  /** Schatten unter Bäumen in den Boden malen. */
  shade: (x: number, z: number, radius: number, strength: number) => void;
  commit: () => void;
}

async function load(signal: AbortSignal): Promise<Uint8Array> {
  const res = await fetch(baked, { signal });
  if (!res.ok || !res.body) throw new Error('Die Bahn konnte nicht geladen werden.');
  return new Uint8Array(await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
}

export async function loadFields(signal: AbortSignal): Promise<Fields> {
  const map = readGround(await load(signal)), t = map.layers, dark = new Float32Array(N * N);
  const a = new Uint16Array(N * N * 4), b = new Uint16Array(N * N * 4);
  for (let c = 0, k = 0; c < N * N; c++, k += 4) {
    a[k] = half(t.fairway[c]); a[k + 1] = half(t.green[c]); a[k + 2] = half(t.bunker[c]); a[k + 3] = half(t.tee[c]);
    b[k] = half(t.height[c]); b[k + 1] = half(t.land[c]); b[k + 3] = half(1);
  }
  const texture = (data: Uint16Array<ArrayBuffer>) => {
    const tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat, THREE.HalfFloatType);
    tex.minFilter = tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  };
  const shape = texture(a), relief = texture(b);
  return {
    ...map, shape, relief,
    shade: (x, z, radius, strength) => map.disc(x, z, radius, (c, d) => { dark[c] = 1 - (1 - dark[c]) * (1 - strength * (1 - d) * (1 - d)); }),
    commit: () => { for (let c = 0; c < N * N; c++) b[c * 4 + 2] = half(dark[c]); relief.needsUpdate = true; },
  };
}
