import { useEffect, useState } from 'react';
import { ArrowBackRounded, CheckRounded, EmojiEventsRounded, LightbulbOutlined, PauseRounded, PlayArrowRounded, ReplayRounded, VolumeUpRounded } from '@mui/icons-material';
import { Box } from '@mui/material';
import { Link } from 'react-router-dom';
import { PageHeading } from '../../../components/molecules/PageHeading';
import { DIFFICULTIES, QUESTION_BANK, QUIZ_CATEGORIES, type QuizLevel, type QuizQuestion } from '../data/ruecksitzQuiz';

type RoundCount = 3 | 5 | 10;
type QuizScreen = 'handoff' | 'question' | 'answer' | 'summary';

interface SetupPlayer {
  id: string;
  name: string;
  level: QuizLevel;
}

interface QuizPlayer extends SetupPlayer {
  score: number;
  jokerUsed: boolean;
}

interface ActiveQuiz {
  screen: QuizScreen;
  rounds: RoundCount;
  round: number;
  turn: number;
  players: QuizPlayer[];
  current: QuizQuestion | null;
  answeredIndex: number | null;
  answerCorrect: boolean | null;
  lastPoints: number;
  questionDeadline: number | null;
  hiddenAnswers: number[];
  usedQuestionIds: string[];
}

interface QuizPreferences {
  rounds: RoundCount;
  players: SetupPlayer[];
}

const GAME_STORAGE_KEY = 'familyhub-ruecksitz-quiz-game';
const PREFS_STORAGE_KEY = 'familyhub-ruecksitz-quiz-preferences';
const TIME_LIMIT = 60;
const LETTERS = ['A', 'B', 'C', 'D'];
const DEFAULT_PLAYERS: SetupPlayer[] = [
  { id: 'player-1', name: 'Kind 5 Jahre', level: 'leicht' },
  { id: 'player-2', name: 'Kind 7 Jahre', level: 'mittel' },
  { id: 'player-3', name: 'Erwachsener 1', level: 'schwer' },
  { id: 'player-4', name: 'Erwachsener 2', level: 'schwer' }
];

function readStorage<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) as T : null;
  } catch {
    return null;
  }
}

function isQuizLevel(value: unknown): value is QuizLevel {
  return DIFFICULTIES.some(difficulty => difficulty.id === value);
}

function makePlayerId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return `player-${Date.now()}-${Math.round(Math.random() * 10000)}`;
}

function loadPreferences(): QuizPreferences {
  const saved = readStorage<Partial<QuizPreferences>>(PREFS_STORAGE_KEY);
  const players = Array.isArray(saved?.players) && saved.players.length > 0
    ? saved.players.slice(0, 6).map((player, index) => ({
      id: typeof player.id === 'string' ? player.id : `player-${index + 1}`,
      name: typeof player.name === 'string' ? player.name.slice(0, 20) : `Kind ${index + 1}`,
      level: isQuizLevel(player.level) ? player.level : 'mittel'
    }))
    : DEFAULT_PLAYERS;
  const rounds: RoundCount = saved?.rounds === 3 || saved?.rounds === 10 ? saved.rounds : 5;
  return { rounds, players };
}

function shuffle<T>(values: T[]): T[] {
  const result = values.slice();
  for (let index = result.length - 1; index > 0; index -= 1) {
    const target = Math.floor(Math.random() * (index + 1));
    [result[index], result[target]] = [result[target], result[index]];
  }
  return result;
}

function levelIndex(level: QuizLevel): number {
  return DIFFICULTIES.findIndex(difficulty => difficulty.id === level);
}

function drawQuestion(level: QuizLevel, usedQuestionIds: string[]): QuizQuestion {
  const availableForLevel = QUESTION_BANK.filter(question => levelIndex(question.difficulty) <= levelIndex(level));
  const available = availableForLevel.filter(question => !usedQuestionIds.includes(question.id));
  const pool = available.length > 0 ? available : availableForLevel;
  return shuffle(pool)[0] ?? QUESTION_BANK[0];
}

function getCategory(question: QuizQuestion | null) {
  return QUIZ_CATEGORIES.find(category => category.id === question?.category) ?? QUIZ_CATEGORIES[0];
}

function initials(name: string): string {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase() || '?';
}

function cleanPlayerName(name: string, index: number): string {
  return name.trim().slice(0, 20) || `Spieler ${index + 1}`;
}

function createGame(players: SetupPlayer[], rounds: RoundCount): ActiveQuiz {
  return {
    screen: 'handoff',
    rounds,
    round: 1,
    turn: 0,
    players: players.map((player, index) => ({
      ...player,
      name: cleanPlayerName(player.name, index),
      score: 0,
      jokerUsed: false
    })),
    current: null,
    answeredIndex: null,
    answerCorrect: null,
    lastPoints: 0,
    questionDeadline: null,
    hiddenAnswers: [],
    usedQuestionIds: []
  };
}

function isFinale(game: ActiveQuiz): boolean {
  return game.round === game.rounds;
}

export function GamesPage() {
  const savedGame = readStorage<ActiveQuiz>(GAME_STORAGE_KEY);
  const preferences = loadPreferences();
  const [setupPlayers, setSetupPlayers] = useState<SetupPlayer[]>(preferences.players);
  const [setupRounds, setSetupRounds] = useState<RoundCount>(preferences.rounds);
  const [resumeGame, setResumeGame] = useState<ActiveQuiz | null>(savedGame?.screen && savedGame.screen !== 'summary' ? savedGame : null);
  const [game, setGame] = useState<ActiveQuiz | null>(null);
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT);
  const screen = game?.screen ?? 'setup';

  useEffect(() => {
    try {
      window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify({ rounds: setupRounds, players: setupPlayers } satisfies QuizPreferences));
    } catch {
      // Das Spiel bleibt auch ohne lokale Präferenzen spielbar.
    }
  }, [setupPlayers, setupRounds]);

  useEffect(() => {
    if (!game) return;
    try {
      if (game.screen === 'summary') {
        window.localStorage.removeItem(GAME_STORAGE_KEY);
      } else {
        window.localStorage.setItem(GAME_STORAGE_KEY, JSON.stringify(game));
      }
    } catch {
      // Das Spiel bleibt auch ohne automatisches Speichern spielbar.
    }
  }, [game]);

  useEffect(() => {
    if (!game || game.screen !== 'question' || game.questionDeadline === null) return undefined;
    const deadline = game.questionDeadline;
    const updateTimer = () => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setTimeLeft(remaining);
      if (remaining === 0) {
        setGame(current => {
          if (!current || current.screen !== 'question' || current.questionDeadline !== deadline) return current;
          return { ...current, screen: 'answer', answerCorrect: false, lastPoints: 0, questionDeadline: null };
        });
      }
    };
    updateTimer();
    const timerId = window.setInterval(updateTimer, 250);
    return () => window.clearInterval(timerId);
  }, [game?.questionDeadline, game?.screen]);

  const updatePlayer = (id: string, patch: Partial<SetupPlayer>) => {
    setSetupPlayers(players => players.map(player => player.id === id ? { ...player, ...patch } : player));
  };

  const startGame = () => {
    const players = setupPlayers.length > 0 ? setupPlayers : DEFAULT_PLAYERS;
    setResumeGame(null);
    setGame(createGame(players, setupRounds));
  };

  const clearSavedGame = () => {
    try {
      window.localStorage.removeItem(GAME_STORAGE_KEY);
    } catch {
      // Kein Problem: Ein neuer Lauf kann trotzdem gestartet werden.
    }
  };

  const startQuestion = () => {
    if (!game) return;
    const player = game.players[game.turn];
    const question = drawQuestion(player.level, game.usedQuestionIds);
    setTimeLeft(TIME_LIMIT);
    setGame({
      ...game,
      screen: 'question',
      current: question,
      answeredIndex: null,
      answerCorrect: null,
      lastPoints: 0,
      questionDeadline: Date.now() + TIME_LIMIT * 1000,
      hiddenAnswers: [],
      usedQuestionIds: [...game.usedQuestionIds, question.id]
    });
  };

  const answerQuestion = (answerIndex: number) => {
    if (!game || game.screen !== 'question' || !game.current) return;
    const correct = answerIndex === game.current.correctIndex;
    const points = correct ? (isFinale(game) ? 2 : 1) : 0;
    const players = game.players.map((player, index) => index === game.turn ? { ...player, score: player.score + points } : player);
    setGame({ ...game, screen: 'answer', answeredIndex: answerIndex, answerCorrect: correct, lastPoints: points, questionDeadline: null, players });
  };

  const useJoker = () => {
    if (!game || game.screen !== 'question' || !game.current) return;
    const player = game.players[game.turn];
    if (player.jokerUsed || game.hiddenAnswers.length > 0) return;
    const wrongAnswers = shuffle(game.current.answers.map((_, index) => index).filter(index => index !== game.current?.correctIndex)).slice(0, 2);
    setGame({
      ...game,
      hiddenAnswers: wrongAnswers,
      players: game.players.map((entry, index) => index === game.turn ? { ...entry, jokerUsed: true } : entry)
    });
  };

  const readQuestion = () => {
    if (!game?.current || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const visibleAnswers = game.current.answers.filter((_, index) => !game.hiddenAnswers.includes(index));
    const utterance = new SpeechSynthesisUtterance(`${game.current.prompt}. ${visibleAnswers.join('. ')}`);
    utterance.lang = 'de-DE';
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
  };

  const nextQuestion = () => {
    if (!game) return;
    const lastPlayer = game.turn === game.players.length - 1;
    const lastRound = game.round === game.rounds;
    if (lastPlayer && lastRound) {
      setGame({ ...game, screen: 'summary' });
      return;
    }
    setGame({
      ...game,
      screen: 'handoff',
      round: lastPlayer ? game.round + 1 : game.round,
      turn: lastPlayer ? 0 : game.turn + 1,
      current: null,
      answeredIndex: null,
      answerCorrect: null,
      lastPoints: 0,
      questionDeadline: null,
      hiddenAnswers: []
    });
  };

  const pauseGame = () => {
    if (!game) return;
    setResumeGame(game);
    setGame(null);
  };

  const newGame = () => {
    clearSavedGame();
    setResumeGame(null);
    setGame(null);
  };

  const resume = () => {
    if (!resumeGame) return;
    setGame(resumeGame);
    if (resumeGame.questionDeadline) setTimeLeft(Math.max(0, Math.ceil((resumeGame.questionDeadline - Date.now()) / 1000)));
  };

  if (screen === 'setup') {
    return <Box className="fh-games-page">
      <PageHeading eyebrow="FamilyHub · Für die Autofahrt" title="Rücksitz-Quiz" accent="los" actions={<Link className="fh-game-back-link" to="/games"><ArrowBackRounded /> Spiele</Link>} />
      <section className="fh-game-hero" aria-labelledby="fh-game-hero-title">
        <div className="fh-game-hero-icon" aria-hidden="true">🚗</div>
        <div className="fh-game-hero-copy">
          <span className="fh-game-kicker">Ein Handy · gemeinsam spielen</span>
          <h2 id="fh-game-hero-title">Wer kennt sich am besten aus?</h2>
          <p>Das Handy wandert reihum. Jede Person bekommt ihre eigene Frage – mit 60 Sekunden Zeit und einem 50:50-Joker.</p>
        </div>
        <div className="fh-game-hero-stats"><span>{QUIZ_CATEGORIES.length} Kategorien</span><span>60 Sek. pro Frage</span><span>Finale mit doppelten Punkten</span></div>
      </section>

      {resumeGame && <section className="fh-game-resume fh-glass" aria-labelledby="resume-title">
        <div><span className="fh-game-kicker">Spielstand gefunden</span><h2 id="resume-title">Runde {resumeGame.round} von {resumeGame.rounds} wartet</h2><p>{resumeGame.players.map(player => player.name).join(' · ')}</p></div>
        <div className="fh-game-inline-actions"><button className="fh-game-button is-primary" type="button" onClick={resume}><PlayArrowRounded /> Fortsetzen</button><button className="fh-game-button is-quiet" type="button" onClick={newGame}>Neues Spiel</button></div>
      </section>}

      <div className="fh-game-setup-grid">
        <section className="fh-game-card fh-glass" aria-labelledby="players-title">
          <div className="fh-game-section-heading"><div><span className="fh-game-kicker">Schritt 1</span><h2 id="players-title">Wer spielt mit?</h2></div><span className="fh-game-muted">{setupPlayers.length} von 6</span></div>
          <div className="fh-game-player-list">
            {setupPlayers.map((player, index) => <div className="fh-game-player-row" key={player.id}>
              <span className="fh-game-player-number" aria-hidden="true">{index + 1}</span>
              <label className="fh-game-player-name"><span className="fh-game-sr-only">Name von Spieler {index + 1}</span><input value={player.name} maxLength={20} onChange={event => updatePlayer(player.id, { name: event.target.value })} /></label>
              <div className="fh-game-level-picker" aria-label={`Schwierigkeit für ${player.name || `Spieler ${index + 1}`}`}>
                {DIFFICULTIES.map(difficulty => <button className={player.level === difficulty.id ? 'is-selected' : ''} key={difficulty.id} type="button" aria-label={`${difficulty.label}, ${difficulty.hint}`} aria-pressed={player.level === difficulty.id} onClick={() => updatePlayer(player.id, { level: difficulty.id })}>{difficulty.icon}</button>)}
              </div>
              {setupPlayers.length > 1 && <button className="fh-game-remove" type="button" aria-label={`${player.name || `Spieler ${index + 1}`} entfernen`} onClick={() => setSetupPlayers(players => players.filter(entry => entry.id !== player.id))}>×</button>}
            </div>)}
          </div>
          <button className="fh-game-add-player" type="button" disabled={setupPlayers.length >= 6} onClick={() => setSetupPlayers(players => [...players, { id: makePlayerId(), name: `Spieler ${players.length + 1}`, level: 'mittel' }])}>+ Person hinzufügen</button>
          <p className="fh-game-help">🐣 leicht · 🐰 mittel · 🦊 knifflig · 🦉 schwer</p>
        </section>

        <section className="fh-game-card fh-glass" aria-labelledby="rounds-title">
          <div className="fh-game-section-heading"><div><span className="fh-game-kicker">Schritt 2</span><h2 id="rounds-title">Wie lange soll es gehen?</h2></div></div>
          <div className="fh-game-round-picker" role="group" aria-label="Anzahl der Runden">
            {[3, 5, 10].map(rounds => <button className={setupRounds === rounds ? 'is-selected' : ''} type="button" key={rounds} aria-pressed={setupRounds === rounds} onClick={() => setSetupRounds(rounds as RoundCount)}><strong>{rounds}</strong><span>Runden</span></button>)}
          </div>
          <div className="fh-game-round-note"><span aria-hidden="true">💡</span><p>Jede Person bekommt pro Runde eine Frage. Bei {setupRounds} Runden dauert eine Partie ungefähr {Math.max(5, setupRounds * setupPlayers.length * 1.5)}–{Math.max(8, setupRounds * setupPlayers.length * 2.5)} Minuten.</p></div>
          <div className="fh-game-category-preview"><span className="fh-game-kicker">Fragen aus {QUIZ_CATEGORIES.length} Kategorien</span><div>{QUIZ_CATEGORIES.map(category => <span key={category.id} title={category.label}>{category.icon}</span>)}</div></div>
        </section>
      </div>
      <button className="fh-game-start" type="button" onClick={startGame}><PlayArrowRounded /> Los geht’s</button>
    </Box>;
  }

  if (!game) return null;
  const currentPlayer = game.players[game.turn];
  const category = getCategory(game.current);
  const timerPercent = Math.min(100, Math.max(0, (timeLeft / TIME_LIMIT) * 100));

  if (screen === 'handoff') {
    const difficulty = DIFFICULTIES.find(entry => entry.id === currentPlayer.level) ?? DIFFICULTIES[1];
    return <Box className="fh-games-page fh-games-page-live">
      <div className="fh-game-live-top"><span className="fh-game-kicker">Runde {game.round} von {game.rounds}</span><button className="fh-game-small-action" type="button" onClick={pauseGame}><PauseRounded /> Pausieren</button></div>
      {isFinale(game) && <div className="fh-game-finale-banner">🔥 Finale: Jede richtige Antwort zählt doppelt!</div>}
      <section className="fh-game-handoff fh-glass" aria-labelledby="handoff-title">
        <span className="fh-game-handoff-label">Handy weitergeben an</span>
        <div className="fh-game-big-avatar" aria-hidden="true">{initials(currentPlayer.name)}</div>
        <h1 id="handoff-title">{currentPlayer.name}</h1>
        <div className="fh-game-badge-row"><span className="fh-game-badge">{difficulty.icon} {difficulty.label}</span>{!currentPlayer.jokerUsed && <span className="fh-game-badge is-soft">50:50-Joker bereit</span>}</div>
        <p>Wenn nur du den Bildschirm siehst, tippe auf „Ich bin bereit!“</p>
        <button className="fh-game-start" type="button" onClick={startQuestion}><PlayArrowRounded /> Ich bin bereit!</button>
        <button className="fh-game-text-action" type="button" onClick={pauseGame}>Spiel pausieren und später fortsetzen</button>
      </section>
      <ScoreStrip players={game.players} />
    </Box>;
  }

  if (!game.current) return null;
  const question = game.current;
  const answered = screen === 'answer';
  const answerLabel = game.answerCorrect ? `Richtig! +${game.lastPoints} Punkt${game.lastPoints === 1 ? '' : 'e'}` : game.answeredIndex === null ? 'Die Zeit ist um.' : 'Knapp daneben.';

  if (screen === 'question' || screen === 'answer') {
    return <Box className="fh-games-page fh-games-page-live">
      <div className="fh-game-live-top"><div><span className="fh-game-kicker">Runde {game.round} von {game.rounds}{isFinale(game) ? ' · Finale' : ''}</span><strong className="fh-game-live-name">{currentPlayer.name} ist dran</strong></div><div className="fh-game-live-score">{currentPlayer.score} <span>★</span></div></div>
      {!answered && <div className={`fh-game-timer${timeLeft <= 10 ? ' is-hurry' : ''}`} role="timer" aria-label={`${timeLeft} Sekunden verbleiben`}><div className="fh-game-timer-number"><strong>{timeLeft}</strong><span>Sek.</span></div><div className="fh-game-timer-track"><span style={{ width: `${timerPercent}%` }} /></div></div>}
      <section className="fh-game-question fh-glass" aria-labelledby="question-title">
        <div className="fh-game-question-meta"><span className="fh-game-category">{category.icon} {category.label}</span>{isFinale(game) && <span className="fh-game-final-points">2 Punkte</span>}</div>
        <div className="fh-game-question-heading"><h1 id="question-title">{question.prompt}</h1><button className="fh-game-icon-action" type="button" aria-label="Frage vorlesen" onClick={readQuestion}><VolumeUpRounded /></button></div>
        <div className="fh-game-answer-grid">
          {question.answers.map((answer, index) => {
            const isHidden = game.hiddenAnswers.includes(index);
            const isCorrect = answered && index === question.correctIndex;
            const isWrong = answered && game.answeredIndex === index && !isCorrect;
            const className = `fh-game-answer${isCorrect ? ' is-correct' : ''}${isWrong ? ' is-wrong' : ''}${isHidden ? ' is-hidden' : ''}`;
            return <button className={className} type="button" key={answer} disabled={answered || isHidden} onClick={() => answerQuestion(index)}><span className="fh-game-answer-letter">{LETTERS[index]}</span><span>{isHidden ? '50:50' : answer}</span>{isCorrect && <CheckRounded />}</button>;
          })}
        </div>
        {!answered && <div className="fh-game-question-actions"><button className="fh-game-joker" type="button" disabled={currentPlayer.jokerUsed || game.hiddenAnswers.length > 0} onClick={useJoker}><LightbulbOutlined /> {currentPlayer.jokerUsed ? 'Joker verbraucht' : '50:50-Joker'}</button><span>Ein Joker pro Person und Spiel</span></div>}
        {answered && <div className={`fh-game-feedback${game.answerCorrect ? ' is-correct' : ' is-wrong'}`} aria-live="polite"><strong>{answerLabel}</strong><span>Richtig ist: {question.answers[question.correctIndex]}</span><small>{question.explanation}</small></div>}
        {answered && <button className="fh-game-start" type="button" onClick={nextQuestion}>{game.round === game.rounds && game.turn === game.players.length - 1 ? <><EmojiEventsRounded /> Ergebnis ansehen</> : <>Nächste Frage <PlayArrowRounded /></>}</button>}
      </section>
      <ScoreStrip players={game.players} currentPlayerId={currentPlayer.id} />
    </Box>;
  }

  const ranking = [...game.players].sort((a, b) => b.score - a.score);
  return <Box className="fh-games-page fh-games-page-live">
    <section className="fh-game-summary fh-glass" aria-labelledby="summary-title">
      <div className="fh-game-summary-icon" aria-hidden="true">🏆</div>
      <span className="fh-game-kicker">Autofahrt geschafft</span>
      <h1 id="summary-title">Das war euer Rücksitz-Quiz!</h1>
      <p>{game.rounds} Runden · {game.players.length} Spieler · {game.rounds * game.players.length} Fragen</p>
      <div className="fh-game-ranking">{ranking.map((player, index) => <div className={`fh-game-ranking-row${index === 0 ? ' is-winner' : ''}`} key={player.id}><span className="fh-game-rank">{index === 0 ? '🏆' : index + 1}</span><span className="fh-game-ranking-avatar">{initials(player.name)}</span><strong>{player.name}</strong><b>{player.score} <span>★</span></b></div>)}</div>
      <div className="fh-game-summary-actions"><button className="fh-game-button is-primary" type="button" onClick={newGame}><ReplayRounded /> Neue Runde</button><Link className="fh-game-button is-quiet" to="/"><ArrowBackRounded /> Übersicht</Link></div>
    </section>
  </Box>;
}

function ScoreStrip({ players, currentPlayerId }: { players: QuizPlayer[]; currentPlayerId?: string }) {
  return <div className="fh-game-score-strip" aria-label="Punktestand">{players.map(player => <span className={player.id === currentPlayerId ? 'is-current' : ''} key={player.id}><b>{player.name}</b> {player.score} ★</span>)}</div>;
}
