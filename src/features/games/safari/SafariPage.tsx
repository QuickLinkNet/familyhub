import { useCallback, useEffect, useState } from 'react';
import { ArrowBackRounded, CheckRounded, EmojiEventsRounded, LockRounded, PlayArrowRounded, RefreshRounded, SportsEsportsRounded } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { MissionBoard } from './MissionBoard';
import { SafariFrame, SafariStar, pointStyle } from './SafariFrame';
import { calculateProgress, chapterAvailable, chapters, getChapter, replayMission, safariAssets, type Chapter, type ChapterId, type FunGame, type Mission, type Point, type SafariProgress } from './safariData';
import { speakSafari, stopSafariVoice } from './safariVoice';
import { useSafariProgress } from './useSafariProgress';

type Run = { chapter: Chapter; missions: Mission[]; mission: number };
type Reward = { gained: number; unlocked: FunGame[]; finale: boolean };
type SaveState = 'idle' | 'saving' | 'error';
const kitoPositions: Record<ChapterId, Point> = {
  1: { x: 23, y: 80 }, 2: { x: 31, y: 79 }, 3: { x: 51, y: 72 },
  4: { x: 35, y: 48 }, 5: { x: 57, y: 42 }, 6: { x: 77, y: 33 }
};

function AdventureMap({ progress, onChapter, onFinale }: { progress: SafariProgress; onChapter: (id: ChapterId) => void; onFinale: () => void }) {
  const next = chapters.find(chapter => !progress.completed.includes(chapter.id))?.id;
  return <>
    <button className="safari-tree-stars" type="button" aria-label="Sternenbaum" onClick={progress.stars === 8 ? onFinale : () => speakSafari('map')}>
      {Array.from({ length: 8 }, (_, index) => <SafariStar key={index} earned={index < progress.stars} />)}
    </button>
    <img className="safari-map-kito" style={pointStyle(next ? kitoPositions[next] : { x: 70, y: 22 })} src={`${safariAssets}kito.png`} alt="" draggable={false} />
    {chapters.map(chapter => {
      const earned = progress.completed.includes(chapter.id);
      const available = chapterAvailable(progress, chapter.id);
      return <button key={chapter.id} type="button"
        className={`safari-map-stop${next === chapter.id ? ' is-next' : ''}${earned ? ' is-complete' : ''}${!available ? ' is-locked' : ''}`}
        style={pointStyle(chapter.map)} aria-label={`${chapter.name}, ${chapter.stars} Stern${chapter.stars === 2 ? 'e' : ''}${earned ? ', abgeschlossen' : available ? ', spielbar' : ', gesperrt'}`}
        onClick={() => available ? onChapter(chapter.id) : speakSafari('locked')} aria-disabled={!available}>
        <span className="safari-map-badge">
          {!available && <LockRounded className="safari-map-lock" />}
          {Array.from({ length: chapter.stars }, (_, i) => <SafariStar key={i} earned={earned} />)}
        </span>
      </button>;
    })}
  </>;
}

export function SafariPage({ demo = false }: { demo?: boolean }) {
  const live = useSafariProgress(!demo);
  const navigate = useNavigate();
  const [demoProgress, setDemoProgress] = useState(() => calculateProgress([]));
  const progress = demo ? demoProgress : live.progress;
  const [run, setRun] = useState<Run | null>(null);
  const [paused, setPaused] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [reward, setReward] = useState<Reward | null>(null);
  const [showWelcome, setShowWelcome] = useState(true);
  const [showFinale, setShowFinale] = useState(false);
  const loading = !demo && live.loading;
  const failed = !demo && live.error && !progress.completed.length;
  const ready = !loading && !failed;
  const currentMission = run?.missions[run.mission];

  useEffect(() => () => stopSafariVoice(), []);

  const start = () => {
    setShowWelcome(false);
    speakSafari(progress.stars === 0 ? 'intro' : 'map');
  };

  const startChapter = (id: ChapterId) => {
    if (!chapterAvailable(progress, id)) return;
    const chapter = getChapter(id);
    const missions = progress.completed.includes(id) ? chapter.missions.map(replayMission) : chapter.missions;
    setShowWelcome(false);
    setReward(null);
    setPaused(false);
    setSaveState('idle');
    setRun({ chapter, missions, mission: 0 });
    speakSafari(chapter.voice, missions[0].voice);
  };

  const saveChapter = useCallback(async () => {
    if (!run) return;
    const chapter = run.chapter.id;
    const alreadyCompleted = progress.completed.includes(chapter);
    setSaveState('saving');
    try {
      let updated = progress;
      if (!alreadyCompleted) {
        if (demo) {
          updated = calculateProgress([...progress.completed, chapter]);
          setDemoProgress(updated);
        } else {
          updated = await live.complete(chapter);
        }
      }
      const gained = alreadyCompleted ? 0 : demo ? updated.stars - progress.stars : updated.awardedStars ?? run.chapter.stars;
      const unlocked = gained > 0 ? updated.unlockedGames.filter(game => !progress.unlockedGames.includes(game)) : [];
      const finale = updated.stars === 8 && gained > 0;
      setSaveState('idle');
      setRun(null);
      setReward({ gained, unlocked, finale });
      setShowFinale(finale);
      speakSafari(
        gained === 0 ? 'replayDone' : gained === 2 ? 'chapterDone2' : 'chapterDone1',
        ...unlocked.map(game => game === 'memory' ? 'unlockMemory' : 'unlockBalloons'),
        ...(finale ? ['finale'] : [])
      );
    } catch {
      setSaveState('error');
      speakSafari('saveError');
    }
  }, [demo, live.complete, progress, run]);

  const nextMission = useCallback(() => {
    if (!run || saveState !== 'idle') return;
    if (run.mission + 1 >= run.missions.length) {
      void saveChapter();
      return;
    }
    const next = run.mission + 1;
    setRun({ ...run, mission: next });
    speakSafari(run.missions[next].voice);
  }, [run, saveState, saveChapter]);

  const returnToMap = () => {
    stopSafariVoice();
    setRun(null);
    setPaused(false);
    setSaveState('idle');
    setReward(null);
    setShowFinale(false);
    setShowWelcome(false);
  };

  const openFinale = () => {
    setShowFinale(true);
    speakSafari('finale');
  };
  const back = () => {
    if (saveState === 'saving') return;
    if (run) { setPaused(true); speakSafari('pause'); }
    else if (reward || showFinale) returnToMap();
    else { stopSafariVoice(); navigate('/games'); }
  };
  const repeat = () => {
    if (saveState === 'error') speakSafari('saveError');
    else if (paused) speakSafari('pause');
    else if (showFinale) speakSafari('finale');
    else if (reward) speakSafari(reward.gained === 0 ? 'replayDone' : reward.gained === 2 ? 'chapterDone2' : 'chapterDone1', ...reward.unlocked.map(game => game === 'memory' ? 'unlockMemory' : 'unlockBalloons'));
    else if (currentMission) speakSafari(currentMission.voice);
    else speakSafari(progress.stars === 0 ? 'intro' : 'map');
  };

  return <SafariFrame scene={showFinale ? 'finale' : run?.chapter.scene ?? 'map'} stars={progress.stars} onBack={back} onSpeak={repeat} pause={!!run}
    mission={run ? { current: run.mission, total: run.missions.length } : undefined}>
    {ready && !run && !showFinale && <AdventureMap progress={progress} onChapter={startChapter} onFinale={openFinale} />}
    {run && currentMission && <MissionBoard key={`${run.chapter.id}-${run.mission}`} mission={currentMission} paused={paused || saveState !== 'idle'} onComplete={nextMission} />}
    {loading && <div className="safari-overlay"><div className="safari-dialog" role="status"><span className="safari-loading">★</span><p>Die Safari wird geladen …</p></div></div>}
    {failed && <div className="safari-overlay"><div className="safari-dialog"><p>Die Safari kann gerade nicht geladen werden.</p><button className="safari-round" onClick={() => void live.retry()} aria-label="Erneut versuchen"><RefreshRounded /></button></div></div>}
    {ready && !run && showWelcome && !reward && !showFinale && <div className="safari-overlay safari-welcome">
      <div className="safari-dialog"><h1>Zahlen-Safari</h1><p>Kito und der Sternenbaum</p><button className="safari-round safari-big" type="button" onClick={start} aria-label="Abenteuer starten"><PlayArrowRounded /></button></div>
    </div>}
    {paused && saveState === 'idle' && <div className="safari-overlay"><div className="safari-dialog" role="dialog" aria-label="Spielpause">
      <button className="safari-round safari-big" type="button" onClick={() => { setPaused(false); if (currentMission) speakSafari(currentMission.voice); }} aria-label="Weiterspielen"><PlayArrowRounded /></button>
      <button className="safari-round" type="button" onClick={returnToMap} aria-label="Zur Abenteuerkarte"><ArrowBackRounded /></button>
    </div></div>}
    {saveState !== 'idle' && <div className="safari-overlay"><div className="safari-dialog" role="status">
      {saveState === 'saving' ? <><span className="safari-loading">★</span><p>Deine Sterne werden gespeichert …</p></> : <>
        <p>Dein Stern wartet noch.</p><button className="safari-round safari-big" type="button" onClick={() => void saveChapter()} aria-label="Stern erneut speichern"><RefreshRounded /></button></>}
    </div></div>}
    {reward && !showFinale && <div className="safari-overlay"><div className="safari-dialog safari-reward" role="dialog" aria-label="Kapitel geschafft">
      <div className="safari-reward-stars">{reward.gained > 0 ? Array.from({ length: reward.gained }, (_, i) => <SafariStar key={i} />) : <CheckRounded />}</div>
      <h2>{reward.gained > 0 ? `+${reward.gained} ⭐` : 'Geschafft!'}</h2>
      {reward.unlocked.length > 0 && <p>Neues Spaßspiel! <SportsEsportsRounded /></p>}
      {reward.unlocked.length > 0 && <button className="safari-round" type="button" onClick={() => {
        const unlockedGame = reward.unlocked[0];
        navigate(unlockedGame === 'memory' ? (demo ? '/games/memory-demo' : '/games/memory') : (demo ? `/games/safari-demo/play/${unlockedGame}` : `/games/play/${unlockedGame}`));
      }} aria-label="Neues Spaßspiel starten"><SportsEsportsRounded /></button>}
      <button className="safari-round safari-big" type="button" onClick={returnToMap} aria-label="Weiter zur Abenteuerkarte"><PlayArrowRounded /></button>
    </div></div>}
    {showFinale && <div className="safari-finale">
      <div className="safari-medal" aria-label="Safari-Medaille"><EmojiEventsRounded /></div>
      <div className="safari-finale-stars">{Array.from({ length: 8 }, (_, index) => <SafariStar key={index} />)}</div>
      <button className="safari-round safari-big" type="button" onClick={returnToMap} aria-label="Zurück zur Safari"><ArrowBackRounded /></button>
    </div>}
  </SafariFrame>;
}
