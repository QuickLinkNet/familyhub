import { LockRounded, PlayArrowRounded, RefreshRounded, SportsEsportsRounded } from '@mui/icons-material';
import { Link } from 'react-router-dom';
import { PageHeading } from '../../../components/molecules/PageHeading';
import { calculateProgress, safariAssets } from '../safari/safariData';
import { SafariStar } from '../safari/SafariFrame';
import { useSafariProgress } from '../safari/useSafariProgress';

const funGames = [
  { id: 'memory', title: 'Tier-Memory', symbol: '🃏', stars: 3, description: 'Finde Paare – allein oder gemeinsam mit bis zu 4.' },
  { id: 'balloons', title: 'Ballon-Spaß', symbol: '🎈', stars: 6, description: 'Bau ein Quatschtier, probier seine Kräfte aus oder geh auf Ballonjagd.' }
] as const;

const arcadeGames = [
  { path: 'zahlenfunken', title: 'Zahlenfunken', description: 'Verbinde Zahlenpaare und bring den Wald zum Leuchten.', image: 'funkenwald.webp' },
  { path: 'wolkenwerft', title: 'Wolkenwerft', description: 'Dreh fallende Bausteine und bau Brücken im Himmel.', image: 'wolkenwerft.webp' }
] as const;

export function GameLibraryPage({ demo = false }: { demo?: boolean }) {
  const { progress: liveProgress, loading, error, retry } = useSafariProgress(!demo);
  const progress = demo ? calculateProgress([1, 2, 3, 4, 5]) : liveProgress;
  return <div className="fh-games-page safari-library">
    <PageHeading eyebrow="FamilyHub" title="Spiele" accent="entdecken" />
    <section aria-labelledby="learning-games">
      <h2 id="learning-games">🧭 Lernspiele</h2>
      <Link to="/games/safari" className="safari-library-hero">
        <img src={`${safariAssets}map.webp`} alt="" />
        <div className="safari-library-hero-content">
          <div className="safari-library-stars"><SafariStar /><strong>{loading ? '…' : `${progress.stars}/8`}</strong></div>
          <h3>Zahlen-Safari</h3><p>Kito und der Sternenbaum · Ab 5 Jahren</p>
          <div className="safari-library-play"><PlayArrowRounded /> Spielen</div>
        </div>
      </Link>
      {error && <button className="fh-game-button is-quiet" onClick={() => void retry()}><RefreshRounded /> Spielstand erneut laden</button>}
    </section>
    <section aria-labelledby="fun-games">
      <h2 id="fun-games">🎮 Freigeschaltete Spiele</h2>
      <div className="safari-library-grid">
        {funGames.map(game => {
          const unlocked = !loading && progress.unlockedGames.includes(game.id);
          const path = game.id === 'memory'
            ? (demo ? '/games/memory-demo' : '/games/memory')
            : (demo ? '/games/safari-demo/play/balloons' : '/games/play/balloons');
          const contents = <><span className="safari-library-game-icon" aria-hidden="true">{game.symbol}</span>
            <div><h3>{game.title}</h3><p>{game.description}</p><strong>{unlocked ? 'Spielbereit' : `★ ${game.stars} Sterne`}</strong></div>
            {unlocked ? <PlayArrowRounded /> : <LockRounded />}</>;
          return unlocked
            ? <Link to={path} className="safari-library-game" key={game.id}>{contents}</Link>
            : <div className="safari-library-game is-locked" key={game.id} aria-label={`${game.title}, ab ${game.stars} Sternen`}>{contents}</div>;
        })}
      </div>
    </section>
    <section aria-labelledby="family-games">
      <h2 id="family-games">👨‍👩‍👧‍👦 Familienspiele</h2>
      <div className="safari-library-grid">
        {arcadeGames.map(game => <Link key={game.path} to={`/games/${game.path}${demo ? '-demo' : ''}`} className="safari-library-game">
          <img className="safari-library-art" src={`${import.meta.env.BASE_URL}game-art/${game.image}`} alt="" />
          <div><h3>{game.title}</h3><p>{game.description}</p></div><PlayArrowRounded />
        </Link>)}
        <Link to={demo ? '/games/sternhafen-demo' : '/games/sternhafen'} className="safari-library-game">
          <span className="safari-library-game-icon" aria-hidden="true">🚀</span>
          <div><h3>Sternhafen</h3><p>Schieb den Weg frei. 60 Weltraumrätsel.</p></div><PlayArrowRounded />
        </Link>
        <Link to={demo ? '/games/quiz-demo' : '/games/quiz'} className="safari-library-game"><span className="safari-library-game-icon">🚗</span><div><h3>Rücksitz-Quiz</h3><p>Logikrätsel und Detektivfragen für die ganze Familie.</p></div><SportsEsportsRounded /></Link>
      </div>
    </section>
  </div>;
}
