import { ArrowBackRounded, LockRounded, ReplayRounded } from '@mui/icons-material';
import { Link, useParams } from 'react-router-dom';
import { BalloonGame } from './balloons/BalloonGame';
import { safariAssets } from './safariData';
import { useSafariProgress } from './useSafariProgress';

export function FunGamePage({ demo = false }: { demo?: boolean }) {
  const { game } = useParams();
  const valid = game === 'balloons';
  const { progress, loading, error, retry } = useSafariProgress(valid && !demo);
  const library = demo ? '/games/library-demo' : '/games';

  if (!valid) return <Link to={library}>Zurück zu den Spielen</Link>;
  if (demo || progress.unlockedGames.includes('balloons')) return <BalloonGame backTo={library} />;

  return <div className="fh-balloon-world">
    <div className="fh-balloon-scene" style={{ backgroundImage: `url("${safariAssets}zebra.webp")` }} aria-hidden="true" />
    <header className="fh-balloon-header">
      <Link className="fh-balloon-control" to={library} aria-label="Zurück"><ArrowBackRounded /></Link>
      <h1>Ballon-Spaß</h1>
    </header>
    <div className="fh-balloon-arena">
      <section className="fh-balloon-panel" aria-live="polite">
        {loading ? <p>Spielstand wird geladen …</p> : error ? <>
          <h2>Spielstand fehlt gerade</h2>
          <button className="fh-balloon-action" type="button" onClick={() => void retry()}><ReplayRounded /> Erneut laden</button>
        </> : <>
          <LockRounded aria-hidden="true" />
          <h2>Dir fehlen noch Safari-Sterne</h2>
          <p>Mit sechs Sternen beginnt die Ballonjagd.</p>
          <Link className="fh-balloon-action" to="/games/safari">Zur Zahlen-Safari</Link>
        </>}
      </section>
    </div>
  </div>;
}
