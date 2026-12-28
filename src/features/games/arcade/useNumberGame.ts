import { useEffect, useMemo, useRef, useState } from 'react';
import type { NumberFlash, NumberRise } from './NumberBoard';
import {
  addNumbers, findPair, isCleared, isLost, nextRound, numberSizes, playPair, readNumberSave, settle, startGame, totalPoints,
  type NumberGame, type NumberSize
} from './numberMatch';

const longestHistory = 60;
const flashMs = 900;

function readText(key: string) {
  try { return localStorage.getItem(key); } catch { return null; }
}

/** Spielstand, Auswahl und alle Züge von Zahlenfunken. Der Stand liegt auf dem Gerät. */
export function useNumberGame(key: string) {
  const [save, setSave] = useState(() => readNumberSave(readText(key)));
  const [history, setHistory] = useState<readonly NumberGame[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [tipOpen, setTipOpen] = useState(false);
  const [flash, setFlash] = useState<NumberFlash | null>(null);
  const [rise, setRise] = useState<NumberRise>({ mark: 0, removedRows: [] });
  const [freshFrom, setFreshFrom] = useState(Infinity);
  const marks = useRef(0);
  const game = save.size && save.games[save.size] || null;
  const pair = useMemo(() => game && findPair(game.cells, numberSizes[game.size].columns), [game]);

  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(save)); } catch { /* Ohne Speicher läuft das Spiel bis zum Schließen weiter. */ }
  }, [key, save]);
  useEffect(() => {
    if (!flash) return;
    const timer = window.setTimeout(() => setFlash(null), flashMs);
    return () => window.clearTimeout(timer);
  }, [flash]);

  /** Legt den neuen Stand ab und räumt Auswahl und Tipp weg. */
  function show(next: NumberGame, past: readonly NumberGame[]) {
    setSave(current => {
      const saved = { ...current, size: next.size, games: { ...current.games, [next.size]: next } };
      return isCleared(next) || isLost(next) ? settle(saved, next) : saved;
    });
    setHistory(past.slice(-longestHistory));
    setSelected(null);
    setTipOpen(false);
    setRise(current => ({ ...current, removedRows: [] }));
    setFreshFrom(Infinity);
  }

  function open(size: NumberSize) {
    setFlash(null);
    show(save.games[size] ?? startGame(size, Math.random), []);
  }

  if (!game) return { save, game, open } as const;

  const { size } = game;
  const guided = game.round === 1 && !save.best[size] && totalPoints(game) < 2;
  return {
    save, game, open, selected, flash, rise, freshFrom, pair, guided,
    hint: tipOpen || guided ? pair : null,
    tipOpen,
    canUndo: history.length > 0 && !isCleared(game),
    toggleTeam: () => setSave(current => ({ ...current, team: !current.team })),
    /** Gibt an, ob ein Paar gefunden wurde. */
    pick(cell: number) {
      if (selected === null || selected === cell) {
        setSelected(selected === cell ? null : cell);
        return false;
      }
      const played = playPair(game, selected, cell, save.team);
      const mark = ++marks.current;
      if (!played) {
        setFlash({ mark, cells: [selected, cell] });
        setSelected(cell);
        return false;
      }
      const { link, gain, removedRows } = played;
      show(played.game, [...history, game]);
      setFlash({ mark, cells: [selected, cell], hit: { link, gain, rows: Math.ceil(game.cells.length / numberSizes[size].columns) } });
      if (removedRows.length) setRise({ mark, removedRows });
      return true;
    },
    add() {
      const next = addNumbers(game);
      if (next === game) return;
      setFlash(null);
      show(next, [...history, game]);
      setFreshFrom(game.cells.length);
    },
    undo() {
      const last = history.at(-1);
      if (!last) return;
      setFlash(null);
      show({ ...last, tips: game.tips }, history.slice(0, -1));
    },
    /** Ein Tipp kostet einmal, auch wenn er schon leuchtet. */
    showTip() {
      if (!pair || !game.tips || tipOpen) return;
      show({ ...game, tips: game.tips - 1 }, history);
      setTipOpen(true);
    },
    next: () => { setFlash(null); show(nextRound(game, Math.random), []); },
    restart() {
      setFlash(null);
      setSave(current => settle(current, game));
      show(startGame(size, Math.random), []);
    }
  } as const;
}
