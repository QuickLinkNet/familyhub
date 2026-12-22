import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { ArrowBackRounded, EmojiEventsRounded, PauseRounded, PlayArrowRounded, RefreshRounded, VolumeOffRounded, VolumeUpRounded } from '@mui/icons-material';
import { Link } from 'react-router-dom';
import { PageHeading } from '../../../components/molecules/PageHeading';
import {
  createMemoryGame,
  isMemoryGame,
  MEMORY_DIFFICULTIES,
  MEMORY_THEMES,
  resolveMemoryPair,
  type MemoryGame,
  type MemoryPairCount,
  type MemoryThemeId
} from './memoryData';

const GAME_STORAGE_KEY = 'familyhub-memory-game-v1';
const PREFS_STORAGE_KEY = 'familyhub-memory-preferences-v1';
const SOUND_STORAGE_KEY = 'familyhub-memory-sound';

interface MemoryPreferences {
  theme: MemoryThemeId;
  pairCount: MemoryPairCount;
  playerNames: string[];
}

const DEFAULT_PREFERENCES: MemoryPreferences = {
  theme: 'animals',
  pairCount: 12,
  playerNames: ['Spieler 1', 'Spieler 2']
};

let memoryAudioContext: AudioContext | null = null;

function readJson(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function loadGame(): MemoryGame | null {
  const value = readJson(GAME_STORAGE_KEY);
  return isMemoryGame(value) && value.status === 'playing' ? value : null;
}

function loadPreferences(): MemoryPreferences {
  const value = readJson(PREFS_STORAGE_KEY) as Partial<MemoryPreferences> | null;
  const theme = MEMORY_THEMES.some(entry => entry.id === value?.theme) ? value!.theme! : DEFAULT_PREFERENCES.theme;
  const pairCount = MEMORY_DIFFICULTIES.some(entry => entry.pairs === value?.pairCount) ? value!.pairCount! : DEFAULT_PREFERENCES.pairCount;
  const playerNames = Array.isArray(value?.playerNames) && value.playerNames.length > 0
    ? value.playerNames.slice(0, 4).map((name, index) => typeof name === 'string' ? name.slice(0, 20) : `Spieler ${index + 1}`)
    : DEFAULT_PREFERENCES.playerNames;
  return { theme, pairCount, playerNames };
}

function loadSoundPreference(): boolean {
  try {
    return window.localStorage.getItem(SOUND_STORAGE_KEY) !== 'off';
  } catch {
    return true;
  }
}

function playTone(frequency: number, duration: number, delay = 0) {
  if (!window.AudioContext) return;
  memoryAudioContext ??= new window.AudioContext();
  const context = memoryAudioContext;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const start = context.currentTime + delay;
  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.12, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

function playMemorySound(kind: 'flip' | 'match' | 'miss' | 'win', enabled: boolean) {
  if (!enabled) return;
  if (kind === 'flip') playTone(420, 0.07);
  if (kind === 'miss') playTone(240, 0.12);
  if (kind === 'match') {
    playTone(560, 0.12);
    playTone(760, 0.16, 0.1);
  }
  if (kind === 'win') {
    playTone(520, 0.13);
    playTone(660, 0.13, 0.12);
    playTone(840, 0.22, 0.24);
  }
}

function initials(name: string): string {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase() || '?';
}

export function MemoryPage() {
  const initialPreferences = useMemo(loadPreferences, []);
  const [theme, setTheme] = useState<MemoryThemeId>(initialPreferences.theme);
  const [pairCount, setPairCount] = useState<MemoryPairCount>(initialPreferences.pairCount);
  const [playerNames, setPlayerNames] = useState(initialPreferences.playerNames);
  const [savedGame, setSavedGame] = useState<MemoryGame | null>(() => loadGame());
  const [game, setGame] = useState<MemoryGame | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(loadSoundPreference);
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify({ theme, pairCount, playerNames } satisfies MemoryPreferences));
    } catch {
      // Das Spiel bleibt ohne lokale Präferenzen vollständig spielbar.
    }
  }, [pairCount, playerNames, theme]);

  useEffect(() => {
    if (!game) return;
    try {
      if (game.status === 'finished') window.localStorage.removeItem(GAME_STORAGE_KEY);
      else window.localStorage.setItem(GAME_STORAGE_KEY, JSON.stringify(game));
    } catch {
      // Das Spiel bleibt ohne automatisches Speichern vollständig spielbar.
    }
  }, [game]);

  useEffect(() => {
    if (!game || game.status !== 'playing' || game.flipped.length !== 2) return undefined;
    const [firstId, secondId] = game.flipped;
    const first = game.cards.find(card => card.cardId === firstId);
    const second = game.cards.find(card => card.cardId === secondId);
    const isMatch = Boolean(first && second && first.id === second.id);
    const willFinish = isMatch && game.matched.length + 2 === game.cards.length;
    const nextPlayer = game.players[(game.currentPlayer + 1) % game.players.length];
    const activePlayer = game.players[game.currentPlayer];
    const timer = window.setTimeout(() => {
      setGame(current => current?.flipped[0] === firstId && current.flipped[1] === secondId ? resolveMemoryPair(current).game : current);
      if (willFinish) {
        setAnnouncement(`Alle Paare gefunden. ${activePlayer.name} hat das letzte Paar entdeckt.`);
        playMemorySound('win', soundEnabled);
      } else if (isMatch) {
        setAnnouncement(`${activePlayer.name} hat ein Paar gefunden und ist noch einmal dran.`);
        playMemorySound('match', soundEnabled);
      } else {
        setAnnouncement(game.players.length > 1 ? `Kein Paar. ${nextPlayer.name} ist dran.` : 'Kein Paar. Versuch es noch einmal.');
        playMemorySound('miss', soundEnabled);
      }
    }, isMatch ? 650 : 1050);
    return () => window.clearTimeout(timer);
  }, [game, soundEnabled]);

  const setSound = (enabled: boolean) => {
    setSoundEnabled(enabled);
    try {
      window.localStorage.setItem(SOUND_STORAGE_KEY, enabled ? 'on' : 'off');
    } catch {
      // Die Einstellung gilt dann nur für diese Sitzung.
    }
    if (enabled) playMemorySound('flip', true);
  };

  const startGame = () => {
    const nextGame = createMemoryGame(theme, pairCount, playerNames);
    setSavedGame(null);
    setGame(nextGame);
    setAnnouncement(`${nextGame.players[0].name} beginnt.`);
  };

  const startSameGame = () => {
    if (!game) return;
    const nextGame = createMemoryGame(game.theme, game.pairCount, game.players.map(player => player.name));
    setGame(nextGame);
    setAnnouncement(`${nextGame.players[0].name} beginnt.`);
  };

  const pauseGame = () => {
    if (!game) return;
    setSavedGame(game);
    setGame(null);
  };

  const discardGame = () => {
    try {
      window.localStorage.removeItem(GAME_STORAGE_KEY);
    } catch {
      // Die neue Partie kann trotzdem gestartet werden.
    }
    setSavedGame(null);
    setGame(null);
  };

  const flipCard = (cardId: string) => {
    if (!game || game.status !== 'playing' || game.flipped.length >= 2 || game.flipped.includes(cardId) || game.matched.includes(cardId)) return;
    playMemorySound('flip', soundEnabled);
    setGame(current => {
      if (!current || current.flipped.length >= 2 || current.flipped.includes(cardId) || current.matched.includes(cardId)) return current;
      return { ...current, flipped: [...current.flipped, cardId], moves: current.moves + (current.flipped.length === 1 ? 1 : 0) };
    });
  };

  const updatePlayerName = (index: number, name: string) => {
    setPlayerNames(names => names.map((entry, entryIndex) => entryIndex === index ? name.slice(0, 20) : entry));
  };

  if (!game) {
    return <div className="fh-memory-page">
      <PageHeading eyebrow="FamilyHub · Gemeinsam spielen" title="Tier-Memory" accent="aufdecken" actions={<Link className="fh-game-back-link" to="/games"><ArrowBackRounded /> Spiele</Link>} />
      <section className="fh-memory-hero" aria-labelledby="memory-hero-title">
        <div className="fh-memory-hero-symbol" aria-hidden="true">🃏</div>
        <div><span className="fh-game-kicker">1–4 Personen · an einem Bildschirm</span><h2 id="memory-hero-title">Wer merkt sich die besten Verstecke?</h2><p>Vier Kartensätze und vier Größen – mit großen Touch-Karten, ohne Stimmen und mit kleinen Soundeffekten.</p></div>
        <div className="fh-memory-hero-facts"><span>4 Kartensätze</span><span>12–30 Karten</span><span>Spielstand wird gemerkt</span></div>
      </section>

      {savedGame && <section className="fh-memory-resume fh-glass" aria-labelledby="memory-resume-title">
        <div><span className="fh-game-kicker">Partie wartet</span><h2 id="memory-resume-title">{savedGame.players.map(player => player.name).join(' · ')}</h2><p>{savedGame.matched.length / 2} von {savedGame.pairCount} Paaren · {savedGame.moves} Züge</p></div>
        <div className="fh-game-inline-actions"><button className="fh-memory-button is-primary" type="button" onClick={() => setGame(savedGame)}><PlayArrowRounded /> Fortsetzen</button><button className="fh-memory-button" type="button" onClick={discardGame}>Verwerfen</button></div>
      </section>}

      <div className="fh-memory-setup">
        <section className="fh-memory-panel fh-glass" aria-labelledby="memory-players-title">
          <div className="fh-memory-section-heading"><div><span className="fh-game-kicker">Schritt 1</span><h2 id="memory-players-title">Wer spielt mit?</h2></div><span>{playerNames.length} von 4</span></div>
          <div className="fh-memory-player-list">
            {playerNames.map((name, index) => <div className="fh-memory-player-row" key={index}>
              <span className="fh-memory-player-avatar" aria-hidden="true">{index + 1}</span>
              <label><span className="fh-game-sr-only">Name von Spieler {index + 1}</span><input value={name} maxLength={20} onChange={event => updatePlayerName(index, event.target.value)} /></label>
              {playerNames.length > 1 && <button className="fh-memory-remove" type="button" aria-label={`${name || `Spieler ${index + 1}`} entfernen`} onClick={() => setPlayerNames(names => names.filter((_, entryIndex) => entryIndex !== index))}>×</button>}
            </div>)}
          </div>
          <button className="fh-memory-add" type="button" disabled={playerNames.length >= 4} onClick={() => setPlayerNames(names => [...names, `Spieler ${names.length + 1}`])}>+ Person hinzufügen</button>
          <p className="fh-memory-hint">Ein Treffer zählt als Paar und dieselbe Person darf noch einmal aufdecken.</p>
        </section>

        <section className="fh-memory-panel fh-glass" aria-labelledby="memory-cards-title">
          <div className="fh-memory-section-heading"><div><span className="fh-game-kicker">Schritt 2</span><h2 id="memory-cards-title">Welche Karten?</h2></div></div>
          <div className="fh-memory-theme-grid" role="radiogroup" aria-label="Kartensatz">
            {MEMORY_THEMES.map(entry => <button key={entry.id} type="button" role="radio" aria-checked={theme === entry.id} className={theme === entry.id ? 'is-selected' : ''} onClick={() => setTheme(entry.id)}><span aria-hidden="true">{entry.symbol}</span><strong>{entry.label}</strong></button>)}
          </div>
          <div className="fh-memory-section-heading"><div><span className="fh-game-kicker">Schritt 3</span><h2>Wie schwer?</h2></div></div>
          <div className="fh-memory-difficulty-grid" role="radiogroup" aria-label="Schwierigkeit">
            {MEMORY_DIFFICULTIES.map(entry => <button key={entry.pairs} type="button" role="radio" aria-checked={pairCount === entry.pairs} className={pairCount === entry.pairs ? 'is-selected' : ''} onClick={() => setPairCount(entry.pairs)}><span aria-hidden="true">{entry.stars}</span><strong>{entry.label}</strong><small>{entry.pairs * 2} Karten</small></button>)}
          </div>
        </section>
      </div>
      <button className="fh-memory-start" type="button" onClick={startGame}><PlayArrowRounded /> Los geht’s!</button>
    </div>;
  }

  const activePlayer = game.players[game.currentPlayer];
  const winners = game.status === 'finished' ? game.players.filter(player => player.pairs === Math.max(...game.players.map(entry => entry.pairs))) : [];
  const columns = game.pairCount <= 8 ? 4 : 6;
  const boardStyle = { '--memory-columns': columns } as CSSProperties;

  return <div className="fh-memory-page is-playing">
    <div className="fh-memory-toolbar">
      <button className="fh-memory-button" type="button" onClick={pauseGame}><PauseRounded /> Pausieren</button>
      <div className="fh-memory-progress"><strong>{game.matched.length / 2}/{game.pairCount}</strong><span>Paare</span></div>
      <div className="fh-memory-progress"><strong>{game.moves}</strong><span>Züge</span></div>
      <button className="fh-memory-icon-button" type="button" aria-label={soundEnabled ? 'Soundeffekte ausschalten' : 'Soundeffekte einschalten'} aria-pressed={!soundEnabled} onClick={() => setSound(!soundEnabled)}>{soundEnabled ? <VolumeUpRounded /> : <VolumeOffRounded />}</button>
    </div>

    <div className="fh-memory-scoreboard" aria-label="Spielstand">
      {game.players.map((player, index) => <div className={index === game.currentPlayer && game.status === 'playing' ? 'is-active' : ''} key={player.id}>
        <span className="fh-memory-player-avatar" aria-hidden="true">{initials(player.name)}</span><span><strong>{player.name}</strong><small>{player.pairs} {player.pairs === 1 ? 'Paar' : 'Paare'}</small></span>
      </div>)}
    </div>

    <div className="fh-memory-turn" aria-live="polite"><span aria-hidden="true">{game.status === 'finished' ? '🏆' : '👆'}</span><strong>{game.status === 'finished' ? 'Alle Paare sind gefunden!' : `${activePlayer.name} ist dran`}</strong></div>
    <span className="fh-game-sr-only" aria-live="polite" aria-atomic="true">{announcement}</span>

    <section className="fh-memory-board-shell fh-glass" aria-label={`Memory mit ${game.cards.length} Karten`}>
      <div className="fh-memory-board" style={boardStyle} data-pairs={game.pairCount}>
        {game.cards.map((card, index) => {
          const visible = game.flipped.includes(card.cardId) || game.matched.includes(card.cardId);
          const matched = game.matched.includes(card.cardId);
          return <button key={card.cardId} type="button" className={`fh-memory-card${visible ? ' is-open' : ''}${matched ? ' is-matched' : ''}`}
            aria-label={visible ? `${card.label}${matched ? ', Paar gefunden' : ''}` : `Karte ${index + 1}, verdeckt`}
            disabled={game.status !== 'playing' || game.flipped.length >= 2 || visible} onClick={() => flipCard(card.cardId)}>
            <span className="fh-memory-card-inner"><span className="fh-memory-card-back" aria-hidden="true">✦</span><span className="fh-memory-card-front" aria-hidden="true">{card.symbol}</span></span>
          </button>;
        })}
      </div>
    </section>

    {game.status === 'finished' && <section className="fh-memory-finish fh-glass" aria-labelledby="memory-finish-title">
      <EmojiEventsRounded aria-hidden="true" />
      <span className="fh-game-kicker">{game.moves} Züge · {game.pairCount} Paare</span>
      <h1 id="memory-finish-title">{winners.length > 1 ? 'Gemeinsam gewonnen!' : `${winners[0]?.name ?? 'Ihr'} gewinnt!`}</h1>
      <p>{winners.length > 1 ? `${winners.map(player => player.name).join(' und ')} haben jeweils ${winners[0].pairs} Paare gefunden.` : `Mit ${winners[0]?.pairs ?? 0} gefundenen Paaren – richtig gut gemerkt!`}</p>
      <div className="fh-memory-ranking">{[...game.players].sort((a, b) => b.pairs - a.pairs).map((player, index) => <div key={player.id}><span>{index + 1}</span><strong>{player.name}</strong><b>{player.pairs} {player.pairs === 1 ? 'Paar' : 'Paare'}</b></div>)}</div>
      <div className="fh-game-inline-actions"><button className="fh-memory-button is-primary" type="button" onClick={startSameGame}><RefreshRounded /> Noch einmal</button><button className="fh-memory-button" type="button" onClick={discardGame}>Neue Auswahl</button></div>
    </section>}
  </div>;
}
