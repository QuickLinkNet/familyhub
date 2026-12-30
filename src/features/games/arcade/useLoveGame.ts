import { useEffect, useMemo, useRef, useState } from 'react';
import {
  couplesLeft, findCouple, isLoveDone, isStuck, keepLove, loveKey, loveSizes, missOf, mixLove, nextLove, playCouple, readLoveSave, startLove,
  type Couple, type LoveGame, type LoveSize, type LoveTarget, type Miss
} from './loveNumbers';

export interface LovePlace { value: number; x: number; y: number }
export interface LoveFlash {
  mark: number;
  tiles: Couple;
  /** Fehlt, wenn es ein Paar war. */
  miss?: Miss;
  /** Wo das Paar lag, solange es noch zu sehen ist. */
  gone?: readonly LovePlace[];
}

const longestHistory = 60;
const flashMs = 1300;
/** So lange steht da, dass nichts mehr passt, bevor gemischt wird. */
const mixMs = 1500;

export function placeOf({ values, columns }: LoveGame, tile: number): LovePlace {
  const x = columns.findIndex(column => column.includes(tile));
  return { value: values[tile], x, y: columns[x].indexOf(tile) };
}

/** Spielstand, Auswahl und alle Züge von „Verliebte Zahlen“. */
export function useLoveGame(initial: unknown) {
  const [save, setSave] = useState(() => readLoveSave(initial));
  const [history, setHistory] = useState<readonly LoveGame[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [tipOpen, setTipOpen] = useState(false);
  const [flash, setFlash] = useState<LoveFlash | null>(null);
  const [board, setBoard] = useState(0);
  const marks = useRef(0);
  const { target, size } = save;
  const game = save.games[loveKey(target, size)] ?? null;
  const couple = useMemo(() => game && findCouple(game), [game]);
  const stuck = Boolean(game && isStuck(game));

  /** Legt den neuen Stand ab und räumt Auswahl und Tipp weg. */
  function show(next: LoveGame, past: readonly LoveGame[]) {
    setSave(current => keepLove(current, next));
    setHistory(past.slice(-longestHistory));
    setSelected(null);
    setTipOpen(false);
  }
  function fresh(next: LoveGame) {
    setFlash(null);
    setBoard(current => current + 1);
    show(next, []);
  }

  useEffect(() => {
    if (!flash) return;
    const timer = window.setTimeout(() => setFlash(null), flashMs);
    return () => window.clearTimeout(timer);
  }, [flash]);
  // Passt nichts mehr, mischt das Feld von selbst. „Zurück“ führt danach vor das letzte Paar, nicht in die Sackgasse.
  useEffect(() => {
    if (!game || !stuck) return;
    const timer = window.setTimeout(() => setSave(current => keepLove(current, mixLove(game, Math.random))), mixMs);
    return () => window.clearTimeout(timer);
  }, [game, stuck]);

  function choose(choice: { target?: LoveTarget; size?: LoveSize }) {
    setSave(current => ({ ...current, ...choice }));
    setHistory([]);
    setSelected(null);
    setTipOpen(false);
    setFlash(null);
  }
  const restart = () => fresh(startLove(target, size, Math.random));
  const next = () => { if (game) fresh(nextLove(game, Math.random)); };

  const total = loveSizes[size] ** 2 / 2;
  /** Beim allerersten Spiel leuchten die ersten beiden Paare von selbst. */
  const guided = Boolean(game && game.round === 1 && !Object.keys(save.hearts).length && couplesLeft(game) > total - 2);

  return {
    save, game, selected, flash, stuck, board, choose, restart, next,
    hint: tipOpen || guided ? couple : null,
    canUndo: Boolean(history.length && game && !isLoveDone(game)),
    /** Weiter im angefangenen Feld oder ein neues. */
    open() {
      if (!game) restart();
      else if (isLoveDone(game)) next();
    },
    /** Gibt an, ob es ein Paar war. */
    pick(tile: number) {
      if (!game || stuck) return false;
      if (selected === null || selected === tile) {
        setSelected(selected === tile ? null : tile);
        return false;
      }
      const tiles = [selected, tile] as const;
      const mark = ++marks.current;
      const played = playCouple(game, selected, tile);
      if (!played) {
        setFlash({ mark, tiles, miss: missOf(game, selected, tile) ?? undefined });
        setSelected(tile);
        return false;
      }
      setFlash({ mark, tiles, gone: tiles.map(gone => placeOf(game, gone)) });
      show(played, [...history, game]);
      return true;
    },
    undo() {
      const last = history.at(-1);
      if (!last || !game) return;
      setFlash(null);
      show({ ...last, tips: game.tips }, history.slice(0, -1));
    },
    /** Ein Tipp zählt einmal, auch wenn er schon leuchtet. */
    showTip() {
      if (!game || !couple || tipOpen) return;
      show({ ...game, tips: game.tips + 1 }, history);
      setTipOpen(true);
    },
    mix() {
      if (!game || stuck) return;
      setFlash(null);
      show(mixLove(game, Math.random), [...history, game]);
    }
  };
}

export type LovePlay = ReturnType<typeof useLoveGame>;
