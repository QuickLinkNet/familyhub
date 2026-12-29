import { useEffect, useMemo, useRef, useState } from 'react';
import type { Act, Preview } from '../golfer/preview';
import { LOOKS, type Who } from '../golfer/looks';
import { dressed, glowOf, petOf, type Wear } from '../golfer/wardrobe';

/** Die eigene Figur mit ihrem Tierchen in 3D, so wie sie gleich auf der Bahn steht. */
export function FigureStage({ who, wear, act = 'stand' }: { who: Who; wear: Wear; act?: Act }) {
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const costume = useMemo(() => ({ look: dressed(who, wear), glow: glowOf(wear), pet: petOf(wear) }), [who, wear]);
  const alive = useRef(false);
  useEffect(() => {
    if (!host) return undefined;
    alive.current = true;
    let opened: Preview | null = null;
    void import('../golfer/preview').then(({ openPreview }) => { if (alive.current) setPreview(opened = openPreview(host)); }).catch(() => undefined);
    return () => { alive.current = false; opened?.dispose(); setPreview(null); };
  }, [host]);
  useEffect(() => { preview?.wear(costume, act); }, [preview, costume, act]);
  return <div ref={setHost} className="golf-stage" role="img" aria-label={`${LOOKS[who].name} in der Umkleide`} />;
}
