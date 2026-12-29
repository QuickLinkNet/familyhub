import { PlayArrowRounded, RefreshRounded, SportsEsportsRounded } from '@mui/icons-material';
import { Link } from 'react-router-dom';
import { PageHeading } from '../../../components/molecules/PageHeading';
import { useOpenGames } from '../access/useGameAccess';
import { GameTile } from '../components/GameTile';
import { calculateProgress, safariAssets } from '../safari/safariData';
import { SafariStar } from '../safari/SafariFrame';
import { useSafariProgress } from '../safari/useSafariProgress';

const funGames = [
  { id: 'memory', title: 'Tier-Memory', symbol: '🃏', stars: 3, description: 'Finde Paare – allein oder gemeinsam mit bis zu 4.' },
  { id: 'balloons', title: 'Ballon-Spaß', symbol: '🎈', stars: 6, description: 'Bau ein Quatschtier, probier seine Kräfte aus oder geh auf Ballonjagd.' }
] as const;

const arcadeGames = [
  { path: 'zahlenfunken', title: 'Zahlenfunken', description: 'Finde gleiche Zahlen und Paare, die 10 ergeben.', image: 'funkenwald.webp' },
  { path: 'wolkenwerft', title: 'Wolkenwerft', description: 'Dreh fallende Bausteine und bau Brücken im Himmel.', image: 'wolkenwerft.webp' }
] as const;

export function GameLibraryPage({ demo = false }: { demo?: boolean }) {
  const { progress: liveProgress, loading, error, retry } = useSafariProgress(!demo);
  const progress = demo ? calculateProgress([1, 2, 3, 4, 5]) : liveProgress;
  const openGames = useOpenGames(!demo).data;
  const golfLocked = openGames !== undefined && !openGames.includes('golf');
  const suffix = demo ? '-demo' : '';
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
          return <GameTile key={game.id} to={path} title={game.title} description={game.description} symbol={game.symbol}
            note={unlocked ? 'Spielbereit' : `★ ${game.stars} Sterne`} locked={!unlocked && `ab ${game.stars} Sternen`} />;
        })}
      </div>
    </section>
    <section aria-labelledby="family-games">
      <h2 id="family-games">👨‍👩‍👧‍👦 Familienspiele</h2>
      <div className="safari-library-grid">
        <GameTile to={`/games/golf${suffix}`} title="Windinsel Golf" description="3D-Golf über die Bucht. Allein oder zu viert, alle am eigenen Gerät." image="windinsel.webp"
          note={golfLocked ? 'Zum Verdienen' : undefined} locked={golfLocked && 'noch nicht freigeschaltet'} />
        {arcadeGames.map(game => <GameTile key={game.path} to={`/games/${game.path}${suffix}`} title={game.title} description={game.description} image={game.image} />)}
        <GameTile to={`/games/sternhafen${suffix}`} title="Sternhafen" description="Schieb den Weg frei. 60 Weltraumrätsel." symbol="🚀" />
        <GameTile to={`/games/quiz${suffix}`} title="Rücksitz-Quiz" description="Logikrätsel und Detektivfragen für die ganze Familie." symbol="🚗" action={<SportsEsportsRounded />} />
      </div>
    </section>
  </div>;
}
