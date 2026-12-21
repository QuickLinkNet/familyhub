import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { CheckRounded } from '@mui/icons-material';
import { pointStyle } from './SafariFrame';
import { spriteNames, spriteUrl, type Mission, type Point } from './safariData';
import { speakSafari, voiceText } from './safariVoice';

type Drag = { index: number; startX: number; startY: number; x: number; y: number; moved: boolean };
type Props = { mission: Mission; paused: boolean; onComplete: () => void };

export function MissionBoard({ mission, paused, onComplete }: Props) {
  const [filled, setFilled] = useState(() => mission.slots.map(slot => Boolean(slot.filled)));
  const [used, setUsed] = useState<number[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [lastPlaced, setLastPlaced] = useState<number | null>(null);
  const activeDrag = useRef<Drag | null>(null);
  const board = useRef<HTMLDivElement>(null);
  const finished = filled.every(Boolean);
  const matchingSlot = mission.slots.findIndex((slot, i) => !filled[i] && (selected === null || slot.sprite === mission.options[selected]));
  const hintSlot = matchingSlot >= 0 ? matchingSlot : mission.slots.findIndex((_, i) => !filled[i]);
  const hintItem = hintSlot < 0 ? -1 : mission.options.findIndex((sprite, i) => !used.includes(i) && sprite === mission.slots[hintSlot].sprite);
  const trayPosition = (index: number): Point => {
    const count = mission.options.length;
    const step = Math.min(12.5, 58 / Math.max(1, count));
    return { x: mission.tray.x + (index - (count - 1) / 2) * step, y: mission.tray.y };
  };

  useEffect(() => {
    if (!finished || paused) return;
    const timer = window.setTimeout(onComplete, 1350);
    return () => window.clearTimeout(timer);
  }, [finished, onComplete, paused]);

  const select = (index: number) => {
    if (!paused && !finished && !used.includes(index)) setSelected(index);
  };

  const place = (slotIndex: number, itemIndex = selected) => {
    if (itemIndex === null) {
      const available = mission.options.map((_, i) => i).filter(i => !used.includes(i));
      if (available.every(i => mission.options[i] === mission.options[available[0]])) itemIndex = available[0] ?? null;
    }
    if (paused || finished || filled[slotIndex] || itemIndex === null || used.includes(itemIndex)) return;
    const slot = mission.slots[slotIndex];
    if (slot.sprite !== mission.options[itemIndex]) {
      setAttempts(value => value + 1);
      speakSafari(attempts >= 1 ? 'hint' : 'retry');
      return;
    }
    const next = filled.map((entry, index) => entry || index === slotIndex);
    setFilled(next);
    setUsed(items => [...items, itemIndex]);
    setSelected(null);
    setLastPlaced(slotIndex);
    setAttempts(0);
    speakSafari(next.every(Boolean) ? 'missionDone' : 'correct');
  };

  const pointerStart = (event: PointerEvent<HTMLButtonElement>, index: number) => {
    if (paused || finished || used.includes(index) || event.button !== 0) return;
    select(index);
    event.currentTarget.setPointerCapture(event.pointerId);
    activeDrag.current = { index, startX: event.clientX, startY: event.clientY, x: event.clientX, y: event.clientY, moved: false };
  };

  const pointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const current = activeDrag.current;
    if (!current) return;
    const moved = current.moved || Math.hypot(event.clientX - current.startX, event.clientY - current.startY) > 8;
    activeDrag.current = { ...current, x: event.clientX, y: event.clientY, moved };
    if (moved) setDrag(activeDrag.current);
  };

  const endDrag = (event: PointerEvent<HTMLButtonElement>) => {
    const current = activeDrag.current;
    activeDrag.current = null;
    setDrag(null);
    if (!current?.moved) return;
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('[data-safari-slot]');
    if (target?.dataset.safariSlot !== undefined) place(Number(target.dataset.safariSlot), current.index);
  };

  const cancelDrag = () => { activeDrag.current = null; setDrag(null); };
  const currentHint = !finished && (attempts >= 2 || (used.length === 0 && mission.options.length === 1));
  const rect = board.current?.getBoundingClientRect();
  const dragPoint = drag && rect ? { x: (drag.x - rect.left) / rect.width * 100, y: (drag.y - rect.top) / rect.height * 100 } : null;

  return <div className="safari-board" ref={board} aria-label={voiceText(mission.voice)}>
    {mission.buckets?.map((point, index) => <img className="safari-bucket" style={pointStyle(point, 19)} key={index} src={spriteUrl('bucket')} alt="" draggable={false} />)}
    {currentHint && hintSlot >= 0 && hintItem >= 0 && !drag && <svg className="safari-guide" viewBox="0 0 100 56.25" preserveAspectRatio="none" aria-hidden="true">
      <path d={`M ${trayPosition(hintItem).x} ${trayPosition(hintItem).y * .5625} Q ${(trayPosition(hintItem).x + mission.slots[hintSlot].x) / 2} ${(mission.slots[hintSlot].y + 14) * .5625} ${mission.slots[hintSlot].x} ${mission.slots[hintSlot].y * .5625}`} />
    </svg>}
    {mission.slots.map((slot, index) => <button
      type="button" key={index} data-safari-slot={index}
      className={`safari-slot${filled[index] ? ' is-filled' : ''}${lastPlaced === index ? ' is-placed' : ''}${currentHint && hintSlot === index ? ' is-hinted' : ''}${selected !== null && !filled[index] ? ' has-selection' : ''}`}
      style={pointStyle(slot, mission.size)} aria-label={filled[index] ? `${spriteNames[slot.sprite]} liegt bereit` : `Freier Platz ${index + 1}`}
      disabled={filled[index] || finished || paused} onClick={() => place(index)}>
      {(filled[index] || slot.preview) && <img className={filled[index] ? '' : 'safari-ghost'} src={spriteUrl(slot.sprite)} alt="" draggable={false} />}
      {!filled[index] && !slot.preview && <span className="safari-empty-target" />}
      {lastPlaced === index && <CheckRounded className="safari-placed-check" aria-hidden="true" />}
    </button>)}
    {mission.options.map((sprite, index) => !used.includes(index) && <button
      type="button" key={index}
      className={`safari-piece${selected === index ? ' is-selected' : ''}${drag?.index === index ? ' is-dragged' : ''}${currentHint && hintItem === index ? ' is-hinted' : ''}`}
      style={pointStyle(trayPosition(index), mission.options.length === 1 ? 14 : Math.min(11.5, 54 / mission.options.length))}
      aria-label={spriteNames[sprite]} aria-pressed={selected === index} disabled={paused || finished}
      onClick={() => select(index)} onPointerDown={event => pointerStart(event, index)}
      onPointerMove={pointerMove} onPointerUp={endDrag} onPointerCancel={cancelDrag}>
      <img src={spriteUrl(sprite)} alt="" draggable={false} />
    </button>)}
    {drag && dragPoint && <img className="safari-drag-preview" style={pointStyle(dragPoint, mission.size)} src={spriteUrl(mission.options[drag.index])} alt="" draggable={false} />}
    {finished && <div className="safari-mission-celebration" aria-live="polite"><CheckRounded /><span className="safari-sr-only">Geschafft!</span></div>}
  </div>;
}
